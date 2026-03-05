import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Stethoscope, Heart, Shield, AlertCircle, Activity, Settings, X, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

type Message = {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
};

type UserProfile = {
  age?: string;
  gender?: string;
  conditions?: string[];
  name?: string;
};

type QuickAction = {
  label: string;
  icon: string;
  action: string;
};

export default function App() {
  return <EnhancedChatbot />;
}

function EnhancedChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: "Welcome! I'm Health Nova 🌟 Your AI Health Assistant.\n\"How can I support your wellness today?\"",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentDisease, setCurrentDisease] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<{role: string, content: string}[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({});
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [profileStep, setProfileStep] = useState(0);
  const [lastSymptoms, setLastSymptoms] = useState<string[]>([]);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyType, setEmergencyType] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Expanded disease database with more conditions
  const diseases: Record<string, { 
    name: string; 
    symptoms: string; 
    causes: string;
    treatment: string; 
    prevention: string;
    whenDoctor: string;
    homeRemedies: string;
    medicines: string;
    category: string;
    severity: 'mild' | 'moderate' | 'severe';
  }> = {
    'fever': { 
      name: 'Fever', 
      symptoms: '• High body temperature (above 99°F)\n• Chills and shivering\n• Sweating\n• Headache\n• Body aches\n• Fatigue\n• Loss of appetite',
      causes: '• Viral infection (cold, flu)\n• Bacterial infection\n• Inflammation\n• Heat exhaustion\n• Vaccination reaction\n• Autoimmune disorders',
      treatment: '• Paracetamol (500mg-1000mg)\n• Ibuprofen (200mg-400mg)\n• Lukewarm sponge bath\n• Drink plenty of fluids\n• Rest\n• Light clothing',
      prevention: '• Good hand hygiene\n• Avoid close contact with sick people\n• Stay up to date on vaccinations\n• Eat nutritious food\n• Exercise regularly',
      whenDoctor: '• Fever above 103°F (39.4°C)\n• Lasts more than 3 days\n• Severe headache with stiff neck\n• Rash\n• Difficulty breathing\n• Confusion',
      homeRemedies: '• Drink plenty of water & fluids\n• Rest in a cool, comfortable room\n• Apply lukewarm compress to forehead\n• Drink ginger tea with honey\n• Eat light foods like soup, fruits\n• Turmeric milk before bedtime',
      medicines: '• Paracetamol (Calpol, Crocin, Panadol)\n• Ibuprofen (Advil, Motrin)\n• Acetaminophen (Tylenol)\n⚠️ ALWAYS consult a doctor before taking medicines! Dosage varies by age and condition.',
      category: 'common',
      severity: 'mild'
    },
    'cough': { 
      name: 'Cough', 
      symptoms: '• Persistent cough (dry or wet)\n• Mucus/Phlegm production\n• Throat irritation\n• Shortness of breath\n• Wheezing\n• Chest tightness',
      causes: '• Viral infection (cold, flu)\n• Allergies\n• Smoke/irritants\n• Asthma\n• GERD (acid reflux)\n• Post-nasal drip',
      treatment: '• Honey (1 tsp for adults)\n• Warm water with lemon\n• Turmeric milk\n• Steam inhalation\n• Cough syrup (if prescribed)\n• Expectorants',
      prevention: '• Avoid dust and pollutants\n• Cover mouth when coughing\n• Wash hands frequently\n• Stay warm\n• Quit smoking\n• Use humidifier',
      whenDoctor: '• Cough lasting more than 2 weeks\n• Blood in cough\n• High fever\n• Difficulty breathing\n• Chest pain\n• Wheezing',
      homeRemedies: '• Honey (1 tsp) in warm water - best for dry cough\n• Steam inhalation with eucalyptus oil\n• Ginger tea with lemon and honey\n• Turmeric milk (haldi doodh)\n• Salt water gargle (warm)\n• Basil (tulsi) leaves with honey',
      medicines: '• Honey (for dry cough)\n• Cough syrups (Benadryl, Corex, Smyle)\n• Expectorants (guaifenesin)\n• Mucolytics (ambroxol)\n⚠️ Consult doctor for proper medicine!',
      category: 'common',
      severity: 'mild'
    },
    'cold': { 
      name: 'Common Cold', 
      symptoms: '• Runny or stuffy nose\n• Sneezing\n• Sore throat\n• Mild fever\n• Cough\n• Fatigue\n• Watery eyes',
      causes: '• Rhinovirus (most common)\n• Contact with infected person\n• Low immunity\n• Cold weather\n• Stress',
      treatment: '• Warm water and fluids\n• Steam inhalation\n• Turmeric milk\n• Rest\n• Vitamin C\n• Decongestants',
      prevention: '• Wash hands frequently with soap\n• Avoid touching face\n• Avoid cold weather/drafts\n• Vitamin C supplements\n• Stay warm\n• Boost immunity with healthy food',
      whenDoctor: '• Symptoms worsen after 10 days\n• High fever (above 101°F)\n• Difficulty breathing\n• Severe sore throat\n• Sinus pain lasting more than a week',
      homeRemedies: '• Steam inhalation (best remedy)\n• Ginger honey tea\n• Warm chicken soup\n• Garlic milk\n• Neti pot for nasal clearance\n• Eucalyptus oil in hot water\n• Rest and hydration',
      medicines: "• Paracetamol for fever\n• Antihistamines (cetirizine)\n• Decongestants (pseudoephedrine)\n• Vitamin C tablets\n⚠️ Antibiotics DON'T work for cold!",
      category: 'common',
      severity: 'mild'
    },
    'flu': { 
      name: 'Flu (Influenza)', 
      symptoms: '• High fever (102-104°F)\n• Severe body aches\n• Headache\n• Extreme fatigue\n• Dry cough\n• Sore throat\n• Chills',
      causes: '• Influenza virus (Type A, B, C)\n• Seasonal changes\n• Crowded places\n• Low immunity',
      treatment: '• Complete rest\n• Plenty of fluids\n• Paracetamol for fever\n• Oseltamivir (Tamiflu) - prescription\n• Warm soups\n• See doctor immediately',
      prevention: "• Get flu vaccine yearly\n• Wash hands frequently\n• Avoid crowded places\n• Don't touch your face\n• Healthy diet\n• Exercise",
      whenDoctor: '• Difficulty breathing\n• Chest pain\n• Confusion\n• Severe vomiting\n• High fever not responding to medication\n• Symptoms improving then worsening',
      homeRemedies: '• Complete bed rest\n• Drink warm fluids (herbal teas)\n• Ginger tea with honey and lemon\n• Honey and lemon in warm water\n• Chicken soup (homemade)\n• Turmeric milk\n• Steam inhalation',
      medicines: '• Paracetamol for fever\n• Oseltamivir (Tamiflu) - prescription only\n• Relenza (zanamivir)\n• Cough suppressants\n⚠️ Early treatment (within 48 hours) works best!',
      category: 'common',
      severity: 'moderate'
    },
    'headache': { 
      name: 'Headache', 
      symptoms: '• Pain in head (mild to severe)\n• Pressure sensation\n• Sensitivity to light/sound\n• Nausea\n• Vomiting\n• Dizziness',
      causes: '• Stress and tension\n• Dehydration\n• Lack of sleep\n• Eye strain\n• Migraine\n• High blood pressure',
      treatment: '• Paracetamol or Ibuprofen\n• Rest in dark, quiet room\n• Cold compress on forehead\n• Gentle head massage\n• Identify and avoid triggers',
      prevention: '• 7-8 hours of sleep\n• Reduce stress (meditation, yoga)\n• Stay hydrated (8 glasses water)\n• Regular meals\n• Take breaks from screens\n• Exercise regularly',
      whenDoctor: '• Sudden severe "thunderclap" headache\n• Headache with fever and stiff neck\n• After head injury\n• Vision changes or double vision\n• First headache after age 50',
      homeRemedies: '• Apply cold compress to forehead\n• Rest in quiet, dark room\n• Drink water (dehydration causes headaches)\n• Massage temples in circular motion\n• Peppermint oil on temples\n• Ginger tea\n• Coffee (in moderation)',
      medicines: '• Paracetamol (500-1000mg)\n• Ibuprofen (200-400mg)\n• Aspirin (for adults)\n• Sumatriptan (for migraine - prescription)\n⚠️ Avoid overuse - can cause rebound headaches!',
      category: 'common',
      severity: 'mild'
    },
    'dengue': { 
      name: 'Dengue Fever', 
      symptoms: '• High fever (104°F+ / 40°C)\n• Severe headache\n• Joint and muscle pain (breakbone fever)\n• Skin rash\n• Extreme fatigue\n• Pain behind eyes\n• Nausea',
      causes: '• Dengue virus (DEN-1, DEN-2, DEN-3, DEN-4)\n• Bite from infected Aedes aegypti mosquito\n• Day-biting mosquito\n• Peak transmission during monsoon',
      treatment: '• Paracetamol ONLY for fever\n• Papaya leaf juice (proven to increase platelets)\n• Tulsi (basil) water\n• Lots of fluids (ORS, coconut water)\n• Complete rest\n• Hospitalization if severe',
      prevention: '• Use mosquito repellent (DEET-based)\n• Wear long sleeves and pants\n• Use mosquito nets\n• Remove stagnant water\n• Use window and door screens\n• Keep surroundings clean',
      whenDoctor: '• High fever after mosquito bite\n• Severe abdominal pain\n• Bleeding (gums, nose)\n• Difficulty breathing\n• Vomiting blood\n• Severe vomiting\n• Platelet count dropping rapidly',
      homeRemedies: '• Papaya leaf juice (2 tbsp twice daily) - HIGHLY RECOMMENDED\n• Tulsi tea (5-6 leaves in hot water)\n• Coconut water (natural electrolytes)\n• Orange juice (vitamin C)\n• Pomegranate (increases platelets)\n• Complete rest is ESSENTIAL',
      medicines: '• ONLY Paracetamol\n⚠️ ABSOLUTELY AVOID: Ibuprofen, Aspirin, Naproxen, Disprin (can cause life-threatening bleeding!)',
      category: 'public-health',
      severity: 'severe'
    },
    'malaria': { 
      name: 'Malaria', 
      symptoms: '• Fever with chills and shivering\n• Profuse sweating\n• Severe headache\n• Nausea and vomiting\n• Muscle pain\n• Fatigue\n• Enlarged spleen',
      causes: '• Plasmodium parasite (P. falciparum, P. vivax, P. malariae, P. ovale)\n• Bite from infected Anopheles mosquito\n• Most dangerous: P. falciparum',
      treatment: '• See doctor IMMEDIATELY\n• Antimalarial medicine (as prescribed)\n• Complete the FULL course\n• Plenty of rest\n• Fluids\n• Monitor for complications',
      prevention: '• Use mosquito nets (bed nets)\n• Apply mosquito repellent\n• Take preventive tablets (for travelers)\n• Eliminate stagnant water\n• Wear long clothes at night\n• Use insecticide-treated nets',
      whenDoctor: '• Fever after travel to malaria area\n• Severe symptoms\n• Recurring fever\n• Confusion\n• Dark urine\n• Seizures',
      homeRemedies: '• IMMEDIATE medical treatment is ESSENTIAL!\n• Turmeric + ginger paste\n• Cinnamon tea\n• Grapefruit\n• Garlic\n• Apple cider vinegar\n⚠️ These are NOT substitutes for medical treatment!',
      medicines: '• Chloroquine (for P. vivax, P. malariae)\n• Artemether-Lumefantrine (Coartem)\n• Doxycycline\n• Primaquine (for dormant parasites)\n⚠️ MUST be prescribed by doctor! Self-medication is dangerous!',
      category: 'public-health',
      severity: 'severe'
    },
    'diabetes': { 
      name: 'Diabetes', 
      symptoms: '• Excessive thirst\n• Frequent urination\n• Extreme fatigue\n• Blurred vision\n• Slow healing wounds\n• Unexplained weight loss\n• Tingling in hands/feet',
      causes: '• Genetics and family history\n• Obesity\n• Sedentary lifestyle\n• Poor diet (high sugar)\n• Age (45+ higher risk)',
      treatment: '• Medicine (as prescribed by doctor)\n• Diet control (low glycemic index)\n• Regular exercise\n• Monitor blood sugar regularly\n• Regular checkups\n• Stress management',
      prevention: '• Maintain healthy weight (BMI 18.5-24.9)\n• Exercise 30 minutes daily\n• Balanced diet (fiber, less sugar)\n• Limit processed foods\n• Regular screening (especially after 45)\n• Manage stress',
      whenDoctor: '• Any symptoms of diabetes\n• Blood sugar levels above normal\n• For regular monitoring\n• Medication adjustment needed',
      homeRemedies: '• Bitter gourd (karela) juice\n• Fenugreek (methi) water\n• Cinnamon tea\n• Regular exercise (walking)\n• Fiber-rich foods\n• Stay hydrated\n⚠️ These are COMPLEMENTS, not replacements for medicine!',
      medicines: '• Metformin (first-line)\n• Glipizide\n• Insulin (as prescribed)\n• DPP-4 inhibitors\n⚠️ NEVER self-medicate! Doctor consultation required for dosage!',
      category: 'chronic',
      severity: 'moderate'
    },
    'blood pressure': { 
      name: 'Blood Pressure (Hypertension)', 
      symptoms: '• Often NO symptoms (silent killer)\n• Headache (especially morning)\n• Dizziness\n• Nosebleed\n• Fatigue\n• Chest discomfort',
      causes: '• Genetics\n• High salt intake\n• Obesity\n• Stress\n• Lack of exercise\n• Smoking\n• Alcohol\n• Kidney disease',
      treatment: '• Low salt diet (less than 5g/day)\n• Regular exercise\n• Medicine (as prescribed)\n• Reduce stress\n• Regular BP monitoring\n• Weight management',
      prevention: "• Less than 5g salt per day\n• Regular exercise (150 min/week)\n• Don't smoke\n• Limit alcohol\n• Manage stress\n• Healthy diet (DASH diet)\n• Regular BP check",
      whenDoctor: '• BP above 140/90 mmHg\n• Severe headache\n• Chest pain\n• Vision problems\n• Difficulty breathing\n• Irregular heartbeat',
      homeRemedies: '• Reduce salt intake significantly\n• Garlic tablets (300mg daily)\n• Basil (tulsi) tea\n• Regular walking (30 min)\n• Deep breathing exercises\n• Reduce caffeine\n• Yoga and meditation\n• Hibiscus tea',
      medicines: '• ACE inhibitors (enalapril, lisinopril)\n• Beta blockers (atenolol, metoprolol)\n• Diuretics (hydrochlorothiazide)\n• ARBs (losartan, valsartan)\n⚠️ Must be prescribed! Never stop medicine suddenly!',
      category: 'chronic',
      severity: 'moderate'
    },
    'asthma': { 
      name: 'Asthma', 
      symptoms: '• Wheezing\n• Shortness of breath\n• Chest tightness\n• Cough (especially at night/early morning)\n• Whistle sound when breathing\n• Difficulty speaking',
      causes: '• Allergens (dust, pollen, mold)\n• Smoke and pollution\n• Cold air\n• Exercise\n• Genetics\n• Respiratory infections\n• Stress',
      treatment: '• Reliever inhaler (salbutamol) - for attacks\n• Controller medicine (inhaled steroids)\n• Avoid triggers\n• Regular checkups\n• Action plan with doctor',
      prevention: '• No dust/smoke exposure\n• Keep home clean\n• Exercise regularly\n• Keep inhaler always ready\n• Avoid pets if allergic\n• Use air purifier\n• Wash bedding regularly',
      whenDoctor: '• First asthma attack ever\n• Worsening symptoms\n• Inhaler not helping\n• Difficulty speaking\n• Lips/fingernails turning blue\n• Peak flow dropping',
      homeRemedies: '• Ginger tea\n• Honey (1 tsp daily)\n• Coffee (emergency - opens airways)\n• Omega-3 fatty acids\n• Turmeric milk\n• But ALWAYS keep inhaler!\n• Breathing exercises',
      medicines: '• RELIEVER: Salbutamol inhaler (Ventolin)\n• CONTROLLER: Inhaled corticosteroids (fluticasone)\n• Combination: Budesonide + Formoterol\n• Montelukast (tablet)\n⚠️ Inhaler is LIFE-SAVING! Always carry it with you!',
      category: 'chronic',
      severity: 'moderate'
    },
    'heart disease': { 
      name: 'Heart Disease', 
      symptoms: '• Chest pain or pressure\n• Shortness of breath\n• Fatigue\n• Irregular heartbeat\n• Pain in arm, jaw, neck\n• Swelling in legs/feet',
      causes: '• High cholesterol\n• Smoking\n• Diabetes\n• Obesity\n• Sedentary lifestyle\n• Genetics\n• High blood pressure',
      treatment: '• See cardiologist immediately\n• Medicine (as prescribed)\n• Heart-healthy diet\n• Regular exercise\n• Surgery/angioplasty if needed\n• Stress management',
      prevention: "• Exercise regularly (150 min/week)\n• Low fat, high fiber diet\n• Don't smoke\n• Manage stress\n• Check cholesterol regularly\n• Control blood pressure\n• Maintain healthy weight",
      whenDoctor: '• Chest pain or discomfort\n• Short of breath\n• Family history of heart disease\n• High risk factors (diabetes, BP, smoking)',
      homeRemedies: '• Omega-3 fatty acids (fish)\n• Garlic (raw or supplements)\n• Green tea\n• Yoga and meditation\n• Walking daily (30 min)\n• Turmeric\n• Fiber-rich foods\n⚠️ These are PREVENTIVE, not substitutes for treatment!',
      medicines: '• Aspirin (low dose)\n• Statins (atorvastatin, rosuvastatin)\n• Beta blockers\n• ACE inhibitors\n• Nitrates\n⚠️ Must be prescribed! Never self-medicate!',
      category: 'chronic',
      severity: 'severe'
    },
    'covid': { 
      name: 'COVID-19', 
      symptoms: '• Fever\n• Dry cough\n• Loss of taste and smell\n• Fatigue\n• Difficulty breathing\n• Sore throat\n• Body aches',
      causes: '• SARS-CoV-2 virus\n• Airborne transmission\n• Contact with infected surfaces\n• Close contact with infected person',
      treatment: '• Isolation for 5-10 days\n• Rest\n• Plenty of fluids\n• Paracetamol for fever\n• Monitor oxygen levels (SpO2)\n• Proning if low oxygen\n• See doctor if severe',
      prevention: '• Get vaccinated and boosted\n• Wear masks in public\n• Wash hands frequently\n• Maintain social distancing\n• Good ventilation\n• Boost immunity (vit C, D, zinc)',
      whenDoctor: '• Difficulty breathing\n• Oxygen below 94%\n• Persistent chest pain\n• Confusion\n• Blue lips/fingernails\n• High fever not responding',
      homeRemedies: '• Steam inhalation\n• Vitamin C (1000mg daily)\n• Zinc supplements (if deficient)\n• Warm fluids\n• Complete rest\n• Prone positioning (if low oxygen)\n• Gargle with salt water\n• Turmeric and ginger',
      medicines: "• Paracetamol for fever\n• Favipiravir (prescription)\n• Molnupiravir (prescription)\n• Ivermectin (controversial - use only if prescribed)\n⚠️ Consult doctor! Don't self-prescribe!",
      category: 'public-health',
      severity: 'moderate'
    },
    'chickenpox': { 
      name: 'Chickenpox', 
      symptoms: '• Itchy red rash\n• Red spots → blisters → scabs\n• Fever\n• Fatigue\n• Loss of appetite\n• Headache',
      causes: '• Varicella-zoster virus\n• Contact with infected person\n• Airborne transmission\n• Touching contaminated surfaces',
      treatment: '• Calamine lotion\n• Cool baths with baking soda\n• Don\'t scratch\n• Loose cotton clothes\n• Paracetamol for fever\n• Acyclovir (prescription)',
      prevention: "• Get vaccinated\n• Avoid infected person\n• Good hygiene\n• Stay home when sick\n• Don't share items",
      whenDoctor: '• Severe rash\n• High fever\n• Difficulty breathing\n• Infected blisters\n• Rash with severe pain\n• If pregnant or immunocompromised',
      homeRemedies: '• Baking soda bath (1 cup in tub)\n• Apply calamine lotion\n• Wear loose cotton clothes\n• Trim nails to prevent scratching\n• Cool compresses\n• Neem leaves in bath\n• Oatmeal baths',
      medicines: "• Paracetamol (for fever)\n• Calamine lotion (for itching)\n• Antihistamines (cetirizine)\n• Acyclovir (prescription - works best within 24 hours)\n⚠️ Don't scratch! Can cause scars and infection!",
      category: 'common',
      severity: 'mild'
    },
    'typhoid': { 
      name: 'Typhoid', 
      symptoms: '• High fever (103-104°F)\n• Headache\n• Stomach pain\n• Weakness\n• Constipation or Diarrhea\n• Rose spots on chest\n• Enlarged spleen',
      causes: '• Salmonella typhi bacteria\n• Contaminated food\n• Contaminated water\n• Poor sanitation',
      treatment: '• See doctor ASAP\n• Antibiotics (azithromycin/ciprofloxacin)\n• ORS solution\n• Complete rest\n• Light, nutritious diet\n• Plenty of fluids',
      prevention: '• Get vaccinated\n• Drink only clean water\n• Eat cooked food\n• Avoid street food\n• Hand washing\n• Peel fruits yourself',
      whenDoctor: '• Prolonged fever\n• Severe symptoms\n• After travel to endemic area\n• For diagnosis (Widal test, blood culture)',
      homeRemedies: '• ORS solution (homemade or packaged)\n• Apple cider vinegar (in water)\n• Basil (tulsi) tea\n• Light diet (rice, bananas)\n• Ginger tea\n• But ANTIBIOTICS are ESSENTIAL!\n⚠️ Home remedies are SUPPORTIVE only!',
      medicines: "• Azithromycin (preferred)\n• Ciprofloxacin\n• Ceftriaxone (injection)\n⚠️ MUST complete full antibiotic course (7-14 days)! Don't stop early!",
      category: 'public-health',
      severity: 'moderate'
    },
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Emergency keywords
  const emergencyKeywords = ['chest pain', 'breathing', 'unconscious', 'heart attack', 'stroke', 'severe bleeding', 'cannot breathe', 'dying', 'collapse', 'no pulse', 'seizure', 'severe allergic', 'anaphylaxis'];
  
  // Public health awareness diseases
  const publicHealthDiseases: Record<string, { title: string; info: string }> = {
    'covid19': {
      title: 'COVID-19',
      info: '🦠 **COVID-19** is a respiratory illness caused by SARS-CoV-2 virus.\n\n**Symptoms:** Fever, cough, loss of taste/smell, fatigue, difficulty breathing\n\n**Prevention:**\n• Get vaccinated\n• Wear masks in public\n• Wash hands frequently\n• Maintain social distancing\n• Boost immunity with vitamin C\n\n**What to do:**\nIf positive, isolate for 5 days, rest, drink fluids, monitor oxygen levels.'
    },
    'dengue': {
      title: 'Dengue Fever',
      info: '🦟 **Dengue** is spread by Aedes mosquito bites.\n\n**Symptoms:** High fever, severe headache, joint pain, rash, eye pain\n\n**Prevention:**\n• Use mosquito repellent\n• Wear long sleeves\n• Use mosquito nets\n• Remove stagnant water\n• Use window screens\n\n**What to do:**\nTake ONLY Paracetamol. AVOID ibuprofen/aspirin. Drink papaya leaf juice, fluids.'
    },
    'malaria': {
      title: 'Malaria',
      info: '🦟 **Malaria** is caused by Plasmodium parasite through Anopheles mosquito.\n\n**Symptoms:** Fever with chills, sweating, headache, nausea, muscle pain\n\n**Prevention:**\n• Use mosquito nets\n• Apply repellent\n• Take preventive tablets (for travelers)\n• Eliminate stagnant water\n\n**What to do:**\nSEE A DOCTOR IMMEDIATELY! Early treatment is crucial. Complete full course of antimalarials.'
    },
    'flu': {
      title: 'Influenza (Flu)',
      info: '🤧 **Flu** is a contagious respiratory illness.\n\n**Symptoms:** Fever, body aches, cough, sore throat, fatigue\n\n**Prevention:**\n• Get flu vaccine yearly\n• Wash hands often\n• Avoid touching face\n• Stay away from sick people\n\n**What to do:**\nRest, fluids, paracetamol. See doctor if severe or in high-risk group.'
    },
    'tuberculosis': {
      title: 'Tuberculosis (TB)',
      info: '🦠 **TB** is a serious bacterial infection affecting lungs.\n\n**Symptoms:** Persistent cough (>3 weeks), fever, night sweats, weight loss, fatigue\n\n**Prevention:**\n• BCG vaccination\n• Good ventilation\n• Cover mouth when coughing\n• Healthy lifestyle\n\n**What to do:**\nSEE A DOCTOR! TB is curable with 6-month antibiotic treatment. Don\'t stop medicines early.'
    },
    'hiv': {
      title: 'HIV/AIDS',
      info: '🦠 **HIV** weakens the immune system.\n\n**Early symptoms:** Flu-like symptoms, fever, rash, swollen glands\n\n**Prevention:**\n• Use condoms\n• Don\'t share needles\n• Get tested regularly\n• Mother-to-child prevention available\n\n**What to do:**\nGet tested! Early treatment with ART medicines allows normal life. Reduce stigma.'
    }
  };

  // Daily health tips
  const healthTips = [
    '💧 Drink 8 glasses of water daily for better hydration and health!',
    '🚶 Walk 30 minutes daily to maintain heart health and reduce disease risk.',
    '😴 Get 7-8 hours of sleep for proper body rest and mental clarity.',
    '🍎 Eat fruits and vegetables daily for essential vitamins and minerals.',
    '🧼 Wash hands frequently to prevent infections and disease spread.',
    '😰 Manage stress through meditation, deep breathing, or hobbies you enjoy.',
    '💉 Get vaccinated to protect yourself and community from preventable diseases.',
    '🦷 Brush teeth twice daily and visit dentist regularly for dental health.',
    '☀️ Get moderate sunlight for Vitamin D synthesis and bone health.',
    '🚭 Avoid smoking and limit alcohol for better overall health.'
  ];

  // Emergency detection
  const checkEmergency = (input: string): string | null => {
    const lower = input.toLowerCase();
    for (const keyword of emergencyKeywords) {
      if (lower.includes(keyword)) {
        return `🚨 **EMERGENCY DETECTED!** 🚨

⚠️ **This may be serious. Please seek immediate medical attention!**

🆘 **Call emergency services immediately:**
• Ambulance: 102 (India) / 911 (US) / 999 (UK)

⚠️ **Do not ignore these symptoms:**
• ${keyword.toUpperCase()}

💡 **While waiting for help:**
• Stay calm
• Don't exert yourself
• If conscious, stay in comfortable position
• Call a family member nearby

⚠️ **This is not medical advice. Please consult a doctor immediately!**
        
🏥 Your health is important. Please seek professional medical help right away!`;
      }
    }
    return null;
  };

  // Symptom analysis - find possible diseases
  const analyzeSymptoms = (input: string): string => {
    const lower = input.toLowerCase();
    const possibleDiseases: string[] = [];
    
    const symptomMap: Record<string, string[]> = {
      'fever': ['fever', 'high temperature', 'hot'],
      'cough': ['cough', 'coughing'],
      'headache': ['headache', 'head pain'],
      'body pain': ['body ache', 'body pain', 'muscle pain', 'aches'],
      'throat': ['sore throat', 'throat pain'],
      'runny nose': ['runny nose', 'nasal congestion', 'stuffy nose'],
      'fatigue': ['tired', 'fatigue', 'exhausted', 'weakness'],
      'nausea': ['nausea', 'vomiting', 'sick'],
      'rash': ['rash', 'skin rash'],
      'breathing': ['breathing', 'breathless', 'short of breath']
    };

    for (const [disease, keywords] of Object.entries(symptomMap)) {
      for (const keyword of keywords) {
        if (lower.includes(keyword)) {
          const matchedDisease = Object.keys(diseases).find(d => d === disease || diseases[d].name.toLowerCase().includes(disease));
          if (matchedDisease && !possibleDiseases.includes(matchedDisease)) {
            possibleDiseases.push(matchedDisease);
          }
        }
      }
    }

    if (possibleDiseases.length > 0) {
      let response = "🔍 **Possible conditions based on your symptoms:**\n\n";
      for (const disease of possibleDiseases) {
        const d = diseases[disease];
        response += `📌 **${d.name}**\n• Symptoms: ${d.symptoms.split('\n')[0]}...\n\n`;
      }
      response += "Would you like more details about any of these? Just ask!\n\n💡 Remember: This is not a diagnosis. Please consult a doctor for proper evaluation.";
      return response;
    }
    
    return "";
  };

  // Get empathy response
  const getEmpathyResponse = (disease: string): string => {
    const diseaseName = diseases[disease]?.name || disease;
    
    const empathyMessages = [
      `Oh no! ${diseaseName} can really drain your energy 🤒\nBut don't worry — Health Nova is here to help you recover 💚`,
      `I understand ${diseaseName} can make you feel uncomfortable 😔\nHealth Nova will help you get better 💪`,
      `I see you're dealing with ${diseaseName} 🥺\nHealth Nova is here to support you 💚`
    ];
    
    const randomEmpathy = empathyMessages[Math.floor(Math.random() * empathyMessages.length)];
    
    return `${randomEmpathy}\nWhat would you like to know?\n• Symptoms of ${diseaseName}\n• Treatment for ${diseaseName}\n• Prevention of ${diseaseName}\n• Home remedies\n• When to see a doctor`;
  };

  // Get personalized response
  const getPersonalizedResponse = (input: string): string => {
    const lower = input.toLowerCase();
    
    // Ask for profile info
    if (Object.keys(userProfile).length < 3) {
      if (!userProfile.age) {
        return "To give you better advice, may I know your **age**? (This helps with dosage and recommendations)";
      }
      if (!userProfile.gender) {
        return "Thank you! And your **gender**? (Some conditions affect differently)";
      }
      if (!userProfile.conditions || userProfile.conditions.length === 0) {
        return "Got it! Do you have any **existing medical conditions**? (Like diabetes, blood pressure, asthma, etc.)";
      }
    }
    
    return "";
  };

  // Handle user input
  const handleInput = (userInput: string): string => {
    const lower = userInput.toLowerCase();
    
    // Add to conversation history
    setConversationHistory(prev => [...prev, { role: 'user', content: userInput }]);
    
    // Check for emergency first
    const emergencyResponse = checkEmergency(userInput);
    if (emergencyResponse) return emergencyResponse;
    
    // Check if user is saying they HAVE a disease (e.g., "i have dengue")
    const hasDiseaseDirect = Object.keys(diseases).some(d => 
      lower.includes('i have ' + d) || 
      lower.includes('i am having ' + d) || 
      lower.includes('having ' + d) ||
      lower.includes('i got ' + d)
    );
    
    // If user says they have a disease, show empathetic response (NOT public health info)
    if (hasDiseaseDirect) {
      const matchedDisease = Object.keys(diseases).find(d => 
        lower.includes('i have ' + d) || 
        lower.includes('i am having ' + d) || 
        lower.includes('having ' + d) ||
        lower.includes('i got ' + d)
      );
      if (matchedDisease) {
        setCurrentDisease(matchedDisease);
        return getEmpathyResponse(matchedDisease);
      }
    }
    
    // Only check public health queries if user is NOT saying they have the disease
    // and they're just asking for general information
    if (!hasDiseaseDirect) {
      if ((lower.includes('covid') || lower.includes('corona')) && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.covid19.info;
      }
      if (lower.includes('dengue') && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.dengue.info;
      }
      if (lower.includes('malaria') && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.malaria.info;
      }
      if ((lower.includes('flu') || lower.includes('influenza')) && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.flu.info;
      }
      if ((lower.includes('tb') || lower.includes('tuberculosis')) && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.tuberculosis.info;
      }
      if ((lower.includes('hiv') || lower.includes('aids')) && !lower.includes('symptom') && !lower.includes('treatment') && !lower.includes('medicine') && !lower.includes('doctor')) {
        return publicHealthDiseases.hiv.info;
      }
    }
    
    // Check for health tips
    if (lower.includes('health tip') || lower.includes('wellness tip') || lower.includes('daily tip') || lower.includes('advice')) {
      const randomTip = healthTips[Math.floor(Math.random() * healthTips.length)];
      return `💡 **Daily Health Tip:**\n\n${randomTip}\n\nWould you like more tips? Just ask!`;
    }
    
    // Check for symptom analysis - only for general symptom queries, not when user says they have a disease
    if (!hasDiseaseDirect) {
      const symptomAnalysis = analyzeSymptoms(userInput);
      if (symptomAnalysis) return symptomAnalysis;
    }
    
    // Greetings - simplified
    if (['hi', 'hello', 'hey', 'hi there', 'good morning', 'good afternoon', 'good evening', 'greetings'].some(g => lower === g || lower.startsWith(g + ' '))) {
      return "Hi! I'm here to listen and help 😊✨\nPlease share your health concern so I can guide you! 🩺";
    }
    
    // Thank you
    if (lower.includes('thank')) {
      return "You're welcome! Health Nova is here to help. Ask me anything! 💚";
    }
    
    // Check what user is asking for
    const wantsSymptoms = lower.includes('symptom') || lower.includes('what are the') || lower.includes('signs of');
    const wantsTreatment = lower.includes('treatment') || lower.includes('cure') || lower.includes('medicine') || lower.includes('how to treat');
    const wantsPrevention = lower.includes('prevent') || lower.includes('prevention') || lower.includes('how to avoid') || lower.includes('protect');
    const wantsCauses = lower.includes('cause') || lower.includes('why');
    const wantsDoctor = lower.includes('doctor') || lower.includes('see a doctor') || lower.includes('when to see');
    const wantsRemedies = lower.includes('home remedy') || lower.includes('home care') || lower.includes('natural');
    const wantsMedicine = lower.includes('medicine') || lower.includes('medication') || lower.includes('drug');
    
    // Check if user is mentioning any disease in their current query
    const mentionedDisease = Object.keys(diseases).find(d => lower.includes(d));
    
    // If user says they have a disease/symptom and asks nothing specific
    if (mentionedDisease && !wantsSymptoms && !wantsTreatment && !wantsPrevention && !wantsCauses && !wantsDoctor && !wantsRemedies && !wantsMedicine) {
      setCurrentDisease(mentionedDisease);
      return getEmpathyResponse(mentionedDisease);
    }
    
    // If user asks about symptoms/treatment/prevention/etc. - FIRST check if they mention a NEW disease
    if (mentionedDisease && (wantsSymptoms || wantsTreatment || wantsPrevention || wantsCauses || wantsDoctor || wantsRemedies || wantsMedicine)) {
      setCurrentDisease(mentionedDisease);
      const d = diseases[mentionedDisease];
      if (!d) {
        return "Sorry, I don't have info about that. Tell me your symptom or disease.";
      }
      
      if (wantsSymptoms) {
        return `**${d.name} Symptoms:**\n${d.symptoms}`;
      }
      if (wantsTreatment) {
        return `**${d.name} Treatment:**\n${d.treatment}`;
      }
      if (wantsPrevention) {
        return `**${d.name} Prevention:**\n${d.prevention}`;
      }
      if (wantsCauses) {
        return `**${d.name} Causes:**\n${d.causes}`;
      }
      if (wantsDoctor) {
        return `**${d.name} - When to See a Doctor:**\n${d.whenDoctor}`;
      }
      if (wantsRemedies) {
        return `**${d.name} - Home Remedies:**\n${d.homeRemedies}`;
      }
      if (wantsMedicine) {
        return `**${d.name} - Medicine Guidance:**\n${d.medicines}`;
      }
      
      // Just disease name mentioned - show all info
      return `**${d.name}** - Here's what you need to know:\n\n📋 **Symptoms:**\n${d.symptoms}\n\n🔴 **Causes:**\n${d.causes}\n\n💊 **Treatment:**\n${d.treatment}\n\n🛡️ **Prevention:**\n${d.prevention}\n\n🏥 **When to See a Doctor:**\n${d.whenDoctor}\n\n🏠 **Home Remedies:**\n${d.homeRemedies}\n\n💊 **Medicine:**\n${d.medicines}`;
    }
    
    // Only use previous context if NO new disease is mentioned
    if (currentDisease && (wantsSymptoms || wantsTreatment || wantsPrevention || wantsCauses || wantsDoctor || wantsRemedies || wantsMedicine)) {
      const d = diseases[currentDisease];
      if (!d) {
        setCurrentDisease(null);
        return "Sorry, I don't have info about that. Tell me your symptom or disease.";
      }
      
      if (wantsSymptoms) {
        return `**${d.name} Symptoms:**\n${d.symptoms}`;
      }
      if (wantsTreatment) {
        return `**${d.name} Treatment:**\n${d.treatment}`;
      }
      if (wantsPrevention) {
        return `**${d.name} Prevention:**\n${d.prevention}`;
      }
      if (wantsCauses) {
        return `**${d.name} Causes:**\n${d.causes}`;
      }
      if (wantsDoctor) {
        return `**${d.name} - When to See a Doctor:**\n${d.whenDoctor}`;
      }
      if (wantsRemedies) {
        return `**${d.name} - Home Remedies:**\n${d.homeRemedies}`;
      }
      if (wantsMedicine) {
        return `**${d.name} - Medicine Guidance:**\n${d.medicines}`;
      }
    }
    
    // Default - ask what they need
    if (mentionedDisease) {
      return 'I understand. What would you like to know? (symptoms, treatment, prevention, causes, when to see doctor, home remedies, medicines)';
    }
    
    // Hospital finder (placeholder)
    if (lower.includes('hospital') || lower.includes('doctor near') || lower.includes('clinic')) {
      return "🏥 **Hospital Finder**\n\nTo find nearby hospitals, please:\n\n• Search on Google Maps\n• Call local emergency number\n• Check hospital directories online\n\n🆘 In case of emergency, call:\n• Ambulance: 102 (India)\n• Emergency: 911 (US)\n• Emergency: 999 (UK)\n\n⚠️ For accurate location-based results, please use Google Maps or similar services.";
    }
    
    return "I'm not sure about that. Tell me your symptom or disease name, then ask what you want to know:\n• Symptoms\n• Treatment\n• Prevention\n• Causes\n• When to see doctor\n• Home remedies\n• Medicines\n\nOr ask for health tips! 💡";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = handleInput(userMsg.text);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center">
          <Stethoscope className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg">Health Nova</h1>
          <p className="text-xs text-slate-400">AI Public Health Assistant 🤖</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-emerald-400">
            <Shield className="w-3 h-3" />
            <span>Verified Info</span>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="bg-slate-800/50 border-b border-slate-700 px-4 py-2 flex gap-2 overflow-x-auto">
        <button onClick={() => setInput('health tip')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full whitespace-nowrap">
          💡 Health Tips
        </button>
        <button onClick={() => setInput('covid information')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full whitespace-nowrap">
          🦠 COVID-19
        </button>
        <button onClick={() => setInput('dengue information')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full whitespace-nowrap">
          🦟 Dengue
        </button>
        <button onClick={() => setInput('flu information')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full whitespace-nowrap">
          🤧 Flu
        </button>
        <button onClick={() => setInput('nearest hospital')} className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded-full whitespace-nowrap">
          🏥 Find Hospital
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id} 
            className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.sender === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-100 border border-slate-700'
            }`}>
              <div className="prose prose-sm prose-invert max-w-none whitespace-pre-wrap">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </motion.div>
        ))}
        
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3 flex items-center gap-1">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-slate-800 border-t border-slate-700 p-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Tell me your symptoms or ask about a disease..."
            className="flex-1 bg-slate-700 border border-slate-600 rounded-full px-5 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center hover:bg-emerald-600 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-center text-xs text-slate-500 mt-2 flex items-center justify-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Always consult a doctor for proper diagnosis and treatment. This is for information only.
        </p>
      </div>
    </div>
  );
}
