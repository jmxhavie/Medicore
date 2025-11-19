import { GoogleGenAI } from "@google/genai";
import { Vitals, Patient, Prescription } from "../types";

// Ensure process.env.API_KEY is available
const apiKey = process.env.API_KEY || 'dummy-key'; 
const ai = new GoogleGenAI({ apiKey });

const MODEL_ID = 'gemini-2.5-flash';

// --- External Drug API Helpers (NIH RxNav) ---

/**
 * Fetches the RxNorm Concept Unique Identifier (RxCUI) for a given drug name.
 */
const getRxCui = async (drugName: string): Promise<string | null> => {
  try {
    // Search for the drug name
    const response = await fetch(`https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(drugName)}`);
    const data = await response.json();
    
    // Check if an ID exists
    if (data.idGroup && data.idGroup.rxnormId && data.idGroup.rxnormId.length > 0) {
      return data.idGroup.rxnormId[0];
    }
    return null;
  } catch (error) {
    console.warn(`Failed to fetch RxCUI for ${drugName}`, error);
    return null;
  }
};

/**
 * Checks for interactions between a list of drugs using their RxCUIs.
 */
const checkDrugInteractions = async (rxCuis: string[]): Promise<string[]> => {
  // Need at least 2 drugs to check interaction
  if (rxCuis.length < 2) return [];
  
  try {
    const ids = rxCuis.join('+');
    const response = await fetch(`https://rxnav.nlm.nih.gov/REST/interaction/list.json?rxcuis=${ids}`);
    const data = await response.json();
    
    const warnings: string[] = [];
    
    if (data.fullInteractionTypeGroup) {
      data.fullInteractionTypeGroup.forEach((group: any) => {
        group.fullInteractionType.forEach((type: any) => {
          type.interactionPair.forEach((pair: any) => {
             // Add the description of the interaction
            warnings.push(`• ${pair.description}`);
          });
        });
      });
    }
    return warnings;
  } catch (error) {
    console.warn("Failed to check interactions via external API", error);
    return [];
  }
};

// --- AI Clinical Services ---

export const getDiagnosticSupport = async (
  patient: Patient, 
  symptoms: string, 
  vitals: Vitals | null,
  age: number
): Promise<string> => {
  if (!process.env.API_KEY) return "AI Service Unavailable: Missing API Key.";

  try {
    const vitalStr = vitals ? `BP: ${vitals.systolic}/${vitals.diastolic}, HR: ${vitals.heartRate}, Temp: ${vitals.temperature}C, SpO2: ${vitals.spO2}%` : "Not available";
    
    const prompt = `
      Act as a senior clinical decision support system. 
      Patient: ${age} year old ${patient.gender}.
      History: ${patient.chronicConditions.join(', ')}.
      Chief Complaint & Symptoms: ${symptoms}.
      Vitals: ${vitalStr}.

      Task:
      1. Provide a list of 3 potential differential diagnoses with percentage confidence.
      2. Suggest 3 key lab tests or imaging to confirm.
      3. Highlight any "Red Flags" or critical warnings.
      
      Format as Markdown. Keep it concise and professional.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating clinical support. Please check connection and keys.";
  }
};

export const suggestMedications = async (diagnosis: string, patient: Patient): Promise<string> => {
  if (!process.env.API_KEY) return "AI Unavailable";

  try {
    const age = new Date().getFullYear() - new Date(patient.dob).getFullYear();
    const prompt = `
      Patient Diagnosis: ${diagnosis}
      Patient Profile: ${age} year old ${patient.gender}, History: ${patient.chronicConditions.join(', ')}.
      Allergies: ${patient.allergies.join(', ')}.

      Task: Suggest 3 appropriate medication options for this diagnosis. 
      For each, specify typical dose and frequency. 
      Crucial: Check provided allergies and do not suggest contraindicated drugs.
      
      Output format:
      - Drug Name (Class): Dose | Frequency
    `;
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
    });
    return response.text || "No suggestions.";
  } catch (e) {
    return "Error getting suggestions.";
  }
};

export const validatePrescription = async (
  newDrug: string, 
  existingPrescriptions: Prescription[], 
  patient: Patient
): Promise<{ safe: boolean; warning?: string }> => {
  
  let interactionWarnings: string[] = [];
  let externalCheckPerformed = false;

  // 1. Perform External Database Check (Drug-Drug Interactions)
  try {
    const newDrugCui = await getRxCui(newDrug);
    
    if (newDrugCui) {
      // Get RxCUIs for existing active drugs
      const activeMedNames = existingPrescriptions
        .filter(p => p.status === 'Active')
        .map(p => p.medicationName);
      
      // Fetch IDs for all existing meds
      const existingCuiPromises = activeMedNames.map(name => getRxCui(name));
      const existingCuisRaw = await Promise.all(existingCuiPromises);
      const existingCuis = existingCuisRaw.filter(c => c !== null) as string[];

      // Check interactions if we have the new drug and at least one existing drug
      const allCuis = [newDrugCui, ...existingCuis];
      const apiWarnings = await checkDrugInteractions(allCuis);
      
      if (apiWarnings.length > 0) {
        interactionWarnings = apiWarnings;
      }
      externalCheckPerformed = true;
    }
  } catch (e) {
    console.warn("External API check skipped due to error", e);
  }

  // 2. Perform AI Check (Allergies, Conditions, and Confirmation)
  if (!process.env.API_KEY) {
    // Fallback if AI is down but we found API interactions
    if (interactionWarnings.length > 0) {
       return { safe: false, warning: `External Database Alerts:\n${interactionWarnings.join('\n')}` };
    }
    return { safe: true, warning: "AI Unavailable. No major interactions found in database." };
  }

  try {
    const currentMeds = existingPrescriptions.filter(p => p.status === 'Active').map(p => p.medicationName).join(', ');
    
    // Prepare context for AI
    const dbContext = interactionWarnings.length > 0 
        ? `EXTERNAL DATABASE WARNINGS FOUND: ${JSON.stringify(interactionWarnings)}` 
        : "External database check found no drug-drug interactions.";

    const prompt = `
      Safety Check Task.
      Patient: ${patient.gender}, History: ${patient.chronicConditions.join(', ')}.
      Allergies: ${patient.allergies.join(', ')}.
      Current Meds: ${currentMeds}.
      
      Proposed New Med: ${newDrug}.
      
      Context: ${dbContext}

      Analyze for:
      1. Drug-Allergy Interactions (CRITICAL - Check against patient allergies).
      2. Contraindications with patient history/conditions.
      3. Review the External Database Warnings (if any) and summarize them clearly.
      
      If SAFE (No allergies, no contraindications, and no serious database warnings), return JSON: { "safe": true }
      If UNSAFE/WARNING, return JSON: { "safe": false, "warning": "Clear summary of risks..." }
      
      Return ONLY JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const result = JSON.parse(response.text || '{}');
    return { safe: result.safe, warning: result.warning };

  } catch (e) {
    console.error("Validation Error", e);
    // Fallback: If AI failed but we have API warnings, return those
    if (interactionWarnings.length > 0) {
        return { safe: false, warning: `External Database Alerts:\n${interactionWarnings.join('\n')}` };
    }
    return { safe: true, warning: "AI Validation Failed - Clinical Judgment Required" };
  }
};