import {
  javascript,
  html,
  css,
  reactjs,
  tailwind,
  nodejs,
  git,
  figma,
  threejs,
  project1,
  river,
  track1,
  music,
  medibang,
  csp,
  fl,
  bandlab,
  godot,
  unity,
  python,
  c,
  laravel,
  flutter,
  posgresql,
  arduino,
  track2,
  cert1,
  cert2,
  kelolaku,
  merdeka,
  wirth,
  nanami,
  suisei,
  kaiser,
  cert3,
  leon,
  metbank,
  gambar4,
  miles,
  ospek,
  webmetlen,
  tech,
  art,
  game,
  musicc,
  cert4,
  raapid,
  aircool,
  invera,
  nirmala
} from "../assets";

export const navLinks = [
  {
    id: "about",
    title: "About",
  },
  {
    id: "disciplines",
    title: "Disciplines",
  },
  {
    id: "works",
    title: "Works",
  },
  {
    id: "tech",
    title: "Tech",
  },
  {
    id: "documentation",
    title: "Documentations",
  },
  {
    id: "contact",
    title: "Contact",
  },
];

const projects = [

  //tech
      {
    name: "Nirmala Memorial Park",
    description: "A website for showcasing the Nirmala Memorial Park.",
    tags: [
      { name: "Figma", color: "blue-text-gradient" },
    ],
    image: nirmala,
    source_code_link:
      "https://nirmalamemorialpark.com/",
    category: "tech",
  },
    {
    name: "Raapid Barbershop & Coffee",
    description: "A website for showcasing the Raapid Barbershop & Coffee business.",
    tags: [
      { name: "next.js", color: "blue-text-gradient" },
      { name: "PostgreSQL", color: "blue-text-gradient" },
    ],
    image: raapid,
    source_code_link:
      "#",
    category: "tech",
  },
     {
    name: "Aircool",
    description: "Air conditioning service management system for residential and commercial use.",
    tags: [
      { name: "react", color: "blue-text-gradient" },
    ],
    image: aircool,
    source_code_link:
      "#",
    category: "tech",
  },
   {
    name: "Invera",
    description: "Inventory management system for IT departments.",
    tags: [
      { name: "Flutter", color: "blue-text-gradient" },
      { name: "PostgreSQL", color: "blue-text-gradient" },
      { name: "Express.js", color: "blue-text-gradient" },
      { name: "Rest API", color: "blue-text-gradient" },
    ],
    image: invera,
    source_code_link:
      "#",
    category: "tech",
  },
    {
    name: "Website SMK Pariwisata Metland",
    description: "A website for showcasing the SMK Pariwisata Metland school.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "Laravel", color: "blue-text-gradient" },
      { name: "Tailwind CSS", color: "blue-text-gradient" },
      { name: "Rest API", color: "blue-text-gradient" },
    ],
    image: webmetlen,
    source_code_link:
      "https://smkmetland.net/",
    category: "tech",
  },
    {
    name: "MILES UI/UX Design",
    description: "A UI/UX design project for the Learning Monitoring Student.",
    tags: [{ name: "Figma", color: "blue-text-gradient" }],
    image: miles,
    source_code_link:
      "https://drive.google.com/drive/folders/1nQqbpaAk5VgK8DiQHlP_Bd44TxiSvMDZ?usp=drive_link",
    category: "tech",
  },
    {
    name: "Website OSIS & MPK SMK Pariwisata Metland",
    description:
      "A website for showcasing the OSIS and MPK activities at SMK Pariwisata Metland.",
    tags: [
      { name: "Vue.js", color: "blue-text-gradient" },
      { name: "Laravel", color: "blue-text-gradient" },
      { name: "Tailwind CSS", color: "blue-text-gradient" },
    ],
    image: ospek,
    source_code_link:
      "https://drive.google.com/drive/folders/1LOwPU-FSlJ5Tr1iGPKh5gUdG1wI7SeYh?usp=drive_link",
    category: "tech",
  },
  {
    name: "Pillo Hotel Booking System",
    description: "An Admin panel for booking hotel rooms.",
    tags: [
      { name: "Laravel", color: "blue-text-gradient" },
      { name: "Mysql", color: "blue-text-gradient" },
    ],
    image: gambar4,
    source_code_link:
      "https://drive.google.com/drive/folders/1DvjEmFAI3ZfFiapze2tuKT-_4y7PYyQ-?usp=drive_link",
    category: "tech",
  },
  {
    name: "Metschoo Bank",
    description: "A Admin Dashboard for managing financial transactions.",
    tags: [
      { name: "react js", color: "blue-text-gradient" },
      { name: "PostgreSQL", color: "blue-text-gradient" },
      { name: "Express.js", color: "blue-text-gradient" },
      { name: "Supabase", color: "blue-text-gradient" },
    ],
    image: metbank,
    source_code_link:
      "https://drive.google.com/drive/folders/1YhmO9ww6QNQLQBEUcd1auHdQZtAZEX5u?usp=drive_link",
    category: "tech",
  },
    {
    name: "Kelolaku",
    description: "Kelolaku is a Mobile App for personal finance management.",
    tags: [
      { name: "flutter", color: "blue-text-gradient" },
      { name: "SQlite", color: "blue-text-gradient" },
    ],
    image: kelolaku,
    source_code_link: "https://github.com/asabrightzzz/KelolaKu",
    category: "tech",
  },
  {
    name: "Artisan Beverages Studio Landing Page",
    description: "Web-based platform for introducing artisan beverages.",
    tags: [
      { name: "html", color: "blue-text-gradient" },
      { name: "Javascript", color: "blue-text-gradient" },
    ],
    image: project1,
    source_code_link: "https://github.com/asabrightzzz/homepage-abs",
    category: "tech",
  },
  //art
  {
    name: "River",
    description: "A series of digital artworks inspired by river and ocean.",
    tags: [{ name: "OCs", color: "pink-text-gradient" }],
    image: river,
    source_code_link:
      "https://www.instagram.com/p/CwfoNImRJ4e/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "Kaiser",
    description: "A series form Blue Lock.",
    tags: [{ name: "BlueLock", color: "pink-text-gradient" }],
    image: kaiser,
    source_code_link:
      "https://www.instagram.com/p/CuSBoNzvV2V/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "Merdeka",
    description: "Artwork inspired by the Indonesian independence movement.",
    tags: [{ name: "Indonesia", color: "pink-text-gradient" }],
    image: merdeka,
    source_code_link:
      "https://www.instagram.com/p/Cv2cGSyxp40/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "suisei",
    description: "Artwork inspired by Hoshimachi Suisei.",
    tags: [{ name: "HololiveJP", color: "pink-text-gradient" }],
    image: suisei,
    source_code_link:
      "https://www.instagram.com/p/C8kJMhwyUEa/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "wirth",
    description: "Fanart of Wirth Madl from Mashle.",
    tags: [{ name: "Mashle", color: "pink-text-gradient" }],
    image: wirth,
    source_code_link:
      "https://www.instagram.com/p/C41v-DwxP7T/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "Nanami",
    description: "Fanart of Nanami Kento from Jujutsu Kaisen.",
    tags: [{ name: "JJK", color: "pink-text-gradient" }],
    image: nanami,
    source_code_link:
      "https://www.instagram.com/p/CfCG2OWPoGh/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },
  {
    name: "Leon",
    description: "Fanart of Leon from Resident Evil.",
    tags: [{ name: "RE", color: "pink-text-gradient" }],
    image: leon,
    source_code_link:
      "https://www.instagram.com/p/DYALAngD7xD/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==",
    category: "art",
  },

  //game
  //   {
  //   name: 'Josjis',
  //   description: "adventure game where you explore a mysterious world filled with puzzles and challenges.",
  //   tags: [{ name: "rpg", color: "green-text-gradient" }],
  //   image: river,
  //   source_code_link: "#",
  //   category: "game",
  // },
  
  //music
  {
    name: "Instrumental",
    description: "Hype beat instrumental for various uses.",
    tags: [{ name: "phunk", color: "blue-text-gradient" }],
    image: music,
    audioSrc: track1,
    source_code_link: "https://soundcloud.com/",
    category: "music",
  },
  {
    name: "Love on the Wrong Path",
    description: "Sometimes, love finds you in the most unexpected places.",
    tags: [{ name: "Ballad", color: "blue-text-gradient" }],
    image: river,
    audioSrc: track2,
    source_code_link: "https://soundcloud.com/",
    category: "music",
  },
];

const technologyStacks = [
  // TECH
  { name: "React JS", icon: reactjs, category: "tech" },
  { name: "Three JS", icon: threejs, category: "tech" },
  { name: "Node JS", icon: nodejs, category: "tech" },
  { name: "HTML", icon: html, category: "tech" },
  { name: "CSS", icon: css, category: "tech" },
  { name: "JavaScript", icon: javascript, category: "tech" },
  { name: "Tailwind CSS", icon: tailwind, category: "tech" },
  { name: "Git", icon: git, category: "tech" },
  { name: "Python", icon: python, category: "tech" },
  { name: "C", icon: c, category: "tech" },
  { name: "Laravel", icon: laravel, category: "tech" },
  { name: "Flutter", icon: flutter, category: "tech" },
  { name: "PosgreSQL", icon: posgresql, category: "tech" },
  { name: "Arduino", icon: arduino, category: "tech" },

  // ART
  { name: "Medibang Paint", icon: medibang, category: "art" },
  { name: "Clip Studio Paint", icon: csp, category: "art" },
  { name: "Figma", icon: figma, category: "art" },

  // MUSIC
  { name: "FL Studio", icon: fl, category: "music" },
  { name: "Bandlab", icon: bandlab, category: "music" },

  // GAME
  { name: "Godot", icon: godot, category: "game" },
  { name: "Unity", icon: unity, category: "game" },
];

const documentations = [
  {
    title: "TECH",
    caption:
      "code, learn, and create. I document my journey in the tech world through various projects and experiences.",
    image: tech,
  },
  {
    title: "ART",
    caption:
      "Documentation of my artistic endeavors and creative projects.",
    image: art,
  },
  {
    title: "GAME",
    caption:
      "Documentation of my gaming experiences and projects.",
    image: game,
  },
  {
    title: "MUSIC",
    caption:
      "Documentation of my musical endeavors and creative projects.",
    image: musicc,
  },
];

const certificates = [
  { name: "1st Place UI/UX Design Trilogi Competition", image: cert1 },
  {
    name: "2nd Place UI/UX Design Jendral Achmad Yani University Competition",
    image: cert2,
  },
  {
    name: "3rd Place Website Development SMK Pariwisata Metland Competition",
    image: cert3,
  },
  {
    name: "Certificate of Appreciation of the UI/UX Design Team",
    image: cert4,
  },
];

export { projects, technologyStacks, documentations, certificates };