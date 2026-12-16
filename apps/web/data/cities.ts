import type { City } from "@/types";

export const CITIES: City[] = [
  {
    id: "delhi",
    name: "Delhi",
    code: "DEL",
    state: "Delhi NCR",
    isHub: true,
    tagline: "ISBT Kashmiri Gate & Majnu Ka Tilla",
  },
  {
    id: "chandigarh",
    name: "Chandigarh",
    code: "IXC",
    state: "Chandigarh",
    isHub: true,
    tagline: "Sector 43 ISBT & Tribune Chowk",
  },
  {
    id: "dharamshala",
    name: "Dharamshala",
    code: "DHM",
    state: "Himachal Pradesh",
    isHub: true,
    tagline: "ISBT Dharamshala & Kangra Valley",
  },
  {
    id: "manali",
    name: "Manali",
    code: "MNL",
    state: "Himachal Pradesh",
    isHub: true,
    tagline: "Private Volvo Stand & Mall Road",
  },
  {
    id: "shimla",
    name: "Shimla",
    code: "SLV",
    state: "Himachal Pradesh",
    isHub: true,
    tagline: "ISBT Tutikandi & Victory Tunnel",
  },
  {
    id: "amritsar",
    name: "Amritsar",
    code: "ATQ",
    state: "Punjab",
    tagline: "ISBT Amritsar & Hall Gate",
  },
  {
    id: "mcleod-ganj",
    name: "McLeod Ganj",
    code: "MCL",
    state: "Himachal Pradesh",
    tagline: "McLeod Ganj Bus Stand & Temple Road",
  },
  {
    id: "dalhousie",
    name: "Dalhousie",
    code: "DAL",
    state: "Himachal Pradesh",
    tagline: "Gandhi Chowk & Subhash Chowk",
  },
];

export function getCityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}
