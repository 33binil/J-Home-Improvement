// Company details and everything listed on the pages. Change text here first.

export const COMPANY = {
  name: 'J Home Improvement Inc.',
  phone: '+1 (437) 988-5938',
  phoneLink: 'tel:+14379885938',
  email: 'j@jhomeimprovement.com',
}

export const page = (path = '') => `${import.meta.env.BASE_URL}${path}`
export const image = (name) => `${import.meta.env.BASE_URL}images/${name}.webp`

export const NAV = [
  { id: 'shop', label: 'Shop', href: page('shop/') },
  { id: 'services', label: 'Services', href: page('services/') },
  { id: 'renovations', label: 'Renovations', href: page('renovations/') },
  { id: 'about', label: 'About', href: page('about/') },
  { id: 'contact', label: 'Contact', href: page('contact/') },
]

// What the shop sells. Prices are in the Supabase table `products`, matched by option id.
// `small` = a 960px copy of the picture exists as well.
export const CATALOG = [
  {
    id: 'operatory',
    light: 'Dental Operatory',
    bold: 'Cabinets',
    text: 'Storage and work surfaces around the dental chair.',
    picture: 'operatory', small: true,
    alt: 'Dark operatory cabinets with a pale countertop beside a dental chair',
    options: [
      { id: 'operatory-rear-cabinets', name: 'Rear cabinets' },
      { id: 'operatory-side-cabinets', name: 'Side cabinets' },
      { id: 'operatory-centre-islands', name: 'Centre islands' },
      { id: 'operatory-assistant-cabinets', name: 'Assistant cabinets' },
    ],
  },
  {
    id: 'sterilization',
    light: 'Sterilization',
    bold: 'Cabinets',
    text: 'Keep instruments moving from dirty to clean.',
    picture: 'sterilization', small: true,
    alt: 'Sterilization counter with an autoclave below glass-front wall cabinets',
    options: [
      { id: 'sterilization-sterilization-stations', name: 'Sterilization stations' },
      { id: 'sterilization-instrument-storage', name: 'Instrument storage' },
      { id: 'sterilization-clean-dirty-separation-cabinets', name: 'Clean/dirty separation cabinets' },
    ],
  },
  {
    id: 'laboratory',
    light: 'Dental Laboratory',
    bold: 'Cabinets',
    text: 'Benches and storage for lab work.',
    picture: 'laboratory', small: true,
    alt: 'Dental laboratory workbench with drawers and wall cabinets',
    options: [
      { id: 'laboratory-lab-workstations', name: 'Lab workstations' },
      { id: 'laboratory-storage-cabinets', name: 'Storage cabinets' },
      { id: 'laboratory-workbenches', name: 'Workbenches' },
    ],
  },
  {
    id: 'xray',
    light: 'X-Ray Room',
    bold: 'Cabinetry',
    text: 'Storage and a workstation beside the equipment.',
    picture: 'xray', small: true,
    alt: 'X-ray room with base cabinets, a wall screen and a panoramic X-ray unit',
    options: [
      { id: 'xray-equipment-storage', name: 'Equipment storage' },
      { id: 'xray-workstations', name: 'Workstations' },
    ],
  },
  {
    id: 'reception',
    light: 'Reception &',
    bold: 'Front Desk',
    text: 'The first thing patients see.',
    picture: null,
    alt: 'Line drawing of a reception desk',
    options: [
      { id: 'reception-custom-reception-desks', name: 'Custom reception desks' },
      { id: 'reception-filing-cabinets', name: 'Filing cabinets' },
      { id: 'reception-storage-units', name: 'Storage units' },
    ],
  },
  {
    id: 'storage',
    light: 'Dental Supply',
    bold: 'Storage',
    text: 'Supplies in order and out of the way.',
    picture: 'storage',
    alt: 'Glass-front wall cabinets with boxes and trays of supplies',
    options: [
      { id: 'storage-wall-mounted-cabinets', name: 'Wall-mounted cabinets' },
      { id: 'storage-tall-cabinets', name: 'Tall cabinets' },
      { id: 'storage-drawer-units', name: 'Drawer units' },
    ],
  },
  {
    id: 'treatment',
    light: 'Treatment Room',
    bold: 'Cabinetry',
    text: 'Sinks, mobile units and procedure space.',
    picture: 'sink',
    alt: 'Sink and taps set into a pale countertop over dark cabinets',
    options: [
      { id: 'treatment-sink-cabinets', name: 'Sink cabinets' },
      { id: 'treatment-mobile-cabinets', name: 'Mobile cabinets' },
      { id: 'treatment-procedure-workstations', name: 'Procedure workstations' },
    ],
  },
  {
    id: 'countertops',
    light: '',
    bold: 'Countertops',
    text: 'Hard-wearing surfaces in three materials.',
    picture: 'worktop',
    alt: 'Pale countertop with a sink running along dark cabinets',
    options: [
      { id: 'countertops-quartz', name: 'Quartz' },
      { id: 'countertops-solid-surface', name: 'Solid surface' },
      { id: 'countertops-commercial-grade-laminate', name: 'Commercial-grade laminate' },
    ],
  },
  {
    id: 'millwork',
    light: 'Custom',
    bold: 'Millwork',
    text: 'Shelving, partitions and furniture built in.',
    picture: 'shelving',
    alt: 'Open shelves and wall cabinets with lighting underneath',
    options: [
      { id: 'millwork-custom-shelving', name: 'Custom shelving' },
      { id: 'millwork-partitions', name: 'Partitions' },
      { id: 'millwork-built-in-furniture', name: 'Built-in furniture' },
    ],
  },
]
export const productLink = (id) => page(`shop/${id}/`)
export const productName = (p) => `${p.light} ${p.bold}`.trim()

export const STEPS = [
  { name: 'On-site measurements', text: 'We measure the room in person, so the cabinets are made for the space you have.' },
  { name: 'Custom cabinet design', text: 'We plan the cabinets around the room, the equipment and the way your team works.' },
  { name: '2D layouts and 3D renderings', text: 'You see the floor layout and how the room will look before anything is made.' },
  { name: 'Cabinet manufacturing', text: 'The cabinets are made to the design you approved.' },
  { name: 'Professional installation', text: 'We install the finished cabinetry in your clinic.' },
]

export const RENOVATIONS = [
  { light: 'Renovations', bold: '& Repairs', text: 'From fixing what is worn to changing how a room works.' },
  { light: 'Kitchens', bold: '& Bathrooms', text: 'The two rooms that work hardest, renovated with cabinetry and countertops made to fit.' },
  { light: 'Finished', bold: 'Basements', text: 'Unused space below the house, turned into rooms you can live in.' },
]
