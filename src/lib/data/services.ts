import {
  Heart,
  Bone,
  Baby,
  Brain,
  Stethoscope,
  Syringe,
  Eye,
  Activity,
  Pill,
  Microscope,
  Scan,
  Thermometer,
  Ear,
  ShieldCheck,
  Waves,
  FlaskConical,
  type LucideIcon,
} from "lucide-react"

export interface PublicService {
  icon: LucideIcon
  name: string
  category: string
  specialty: string | null
  description: string
  href: string
  features: string[]
  color: string
}

export const publicServices: PublicService[] = [
  {
    icon: Heart,
    name: "Cardiology",
    category: "Specialty",
    specialty: "Cardiology",
    description: "Complete heart care including ECG, Echo, stress tests, angiography, and cardiac surgeries.",
    href: "/services/cardiology",
    features: ["ECG & Echo", "Angiography", "Pacemaker Implant", "Cardiac Rehab"],
    color: "bg-red-50 text-red-600",
  },
  {
    icon: Bone,
    name: "Orthopedics",
    category: "Surgical",
    specialty: "Orthopedics",
    description: "Expert bone, joint, and spine care with advanced surgical and non-surgical treatments.",
    href: "/services/orthopedics",
    features: ["Joint Replacement", "Spine Surgery", "Sports Medicine", "Fracture Care"],
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Baby,
    name: "Obstetrics & Gynecology",
    category: "Specialty",
    specialty: "Obstetrics & Gynecology",
    description: "Complete women's healthcare from pregnancy care to menopause management.",
    href: "/services/obstetrics-gynecology",
    features: ["Prenatal Care", "Normal & C-Section Delivery", "Gynec Surgeries", "Infertility Treatment"],
    color: "bg-pink-50 text-pink-600",
  },
  {
    icon: Brain,
    name: "Neurology",
    category: "Specialty",
    specialty: "Neurosurgery",
    description: "Specialized care for brain, spine, and nervous system disorders.",
    href: "/services/neurology",
    features: ["Stroke Care", "Epilepsy Treatment", "Headache Clinic", "Movement Disorders"],
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Stethoscope,
    name: "General Medicine",
    category: "Primary Care",
    specialty: "General Medicine",
    description: "Primary healthcare and internal medicine for all age groups.",
    href: "/services/general-medicine",
    features: ["Health Checkups", "Diabetes Care", "Hypertension", "Infectious Diseases"],
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Syringe,
    name: "General Surgery",
    category: "Surgical",
    specialty: "General Surgery",
    description: "Advanced surgical procedures using minimally invasive techniques.",
    href: "/services/general-surgery",
    features: ["Laparoscopic Surgery", "Hernia Repair", "Appendectomy", "Gallbladder Surgery"],
    color: "bg-orange-50 text-orange-600",
  },
  {
    icon: Eye,
    name: "Ophthalmology",
    category: "Specialty",
    specialty: "Ophthalmology",
    description: "Complete eye care including LASIK, cataract surgery, and retinal treatments.",
    href: "/services/ophthalmology",
    features: ["Cataract Surgery", "LASIK", "Glaucoma Treatment", "Retina Care"],
    color: "bg-cyan-50 text-cyan-600",
  },
  {
    icon: Activity,
    name: "Emergency Care",
    category: "Emergency",
    specialty: "Emergency Medicine",
    description: "24/7 emergency services with rapid response team and ICU backup.",
    href: "/emergency",
    features: ["24/7 Availability", "Trauma Care", "ICU Support", "Ambulance Service"],
    color: "bg-red-50 text-red-600",
  },
  {
    icon: Microscope,
    name: "Pathology & Lab",
    category: "Diagnostic",
    specialty: null,
    description: "State-of-the-art diagnostic laboratory with accurate and timely reports.",
    href: "/services/pathology",
    features: ["Blood Tests", "Histopathology", "Microbiology", "Biochemistry"],
    color: "bg-slate-50 text-slate-600",
  },
  {
    icon: Scan,
    name: "Radiology",
    category: "Diagnostic",
    specialty: null,
    description: "Advanced imaging services including CT, MRI, X-ray, and ultrasound.",
    href: "/services/radiology",
    features: ["CT Scan", "MRI", "Digital X-Ray", "Ultrasound"],
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Thermometer,
    name: "Pediatrics",
    category: "Primary Care",
    specialty: "Pediatrics",
    description: "Specialized healthcare for infants, children, and adolescents.",
    href: "/services/pediatrics",
    features: ["Well Baby Clinic", "Vaccinations", "NICU", "Child Development"],
    color: "bg-yellow-50 text-yellow-600",
  },
  {
    icon: Pill,
    name: "Gastroenterology",
    category: "Specialty",
    specialty: "Gastroenterology",
    description: "Comprehensive digestive system care and advanced endoscopic procedures.",
    href: "/services/gastroenterology",
    features: ["Endoscopy", "Colonoscopy", "Liver Care", "ERCP"],
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Waves,
    name: "Nephrology",
    category: "Specialty",
    specialty: "Nephrology",
    description: "Kidney disease management and dialysis services.",
    href: "/services/nephrology",
    features: ["Dialysis", "Kidney Transplant Support", "CKD Management", "Hypertension"],
    color: "bg-teal-50 text-teal-600",
  },
  {
    icon: Ear,
    name: "ENT",
    category: "Specialty",
    specialty: "ENT",
    description: "Expert care for ear, nose, throat, and head & neck conditions.",
    href: "/services/ent",
    features: ["Hearing Tests", "Sinus Surgery", "Tonsillectomy", "Voice Disorders"],
    color: "bg-lime-50 text-lime-600",
  },
  {
    icon: ShieldCheck,
    name: "Dermatology",
    category: "Specialty",
    specialty: "Dermatology",
    description: "Skin, hair, and nail care including cosmetic dermatology.",
    href: "/services/dermatology",
    features: ["Skin Diseases", "Hair Treatment", "Laser Therapy", "Cosmetic Procedures"],
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: FlaskConical,
    name: "Pulmonology",
    category: "Specialty",
    specialty: "Pulmonology",
    description: "Respiratory care including asthma, COPD, and sleep disorders.",
    href: "/services/pulmonology",
    features: ["Asthma Care", "COPD Management", "Sleep Study", "Bronchoscopy"],
    color: "bg-sky-50 text-sky-600",
  },
]

export function getPublicServices() {
  return publicServices
}

export function getServiceCategories(services: PublicService[] = publicServices) {
  return [...new Set(services.map((service) => service.category))].sort()
}

export function getFeaturedServices(limit = 8) {
  return publicServices.slice(0, limit)
}
