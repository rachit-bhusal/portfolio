import {
  MapPin,
  MountainSnow,
  FlaskConical,
  GraduationCap,
  AudioLines,
  VolumeX,
  Sun,
  Moon,
  Sunset,
  Maximize,
  Minimize,
  Settings2,
  BriefcaseBusiness,
  Compass,
  FileText,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  UsersRound,
  Fish,
  Dumbbell,
  Home,
  Building2,
  Camera,
  Lock,
  LockOpen,
  CircleHelp,
  Route,
  Code2,
  Mail,
  Coffee,
  X,
  Menu,
  RotateCcw,
  Map,
  Download,
  Printer,
  Plus,
  Minus,
  Terminal,
  Check,
  Globe,
  ChevronDown,
  Send,
} from 'lucide'
const icons: Record<string, typeof MapPin> = {
  location: MapPin,
  mountain: MountainSnow,
  flask: FlaskConical,
  graduation: GraduationCap,
  sound: AudioLines,
  mute: VolumeX,
  sun: Sun,
  moon: Moon,
  sunset: Sunset,
  expand: Maximize,
  shrink: Minimize,
  settings: Settings2,
  briefcase: BriefcaseBusiness,
  compass: Compass,
  file: FileText,
  out: ArrowUpRight,
  right: ArrowRight,
  back: ArrowLeft,
  people: UsersRound,
  fish: Fish,
  gym: Dumbbell,
  home: Home,
  city: Building2,
  camera: Camera,
  lock: Lock,
  unlock: LockOpen,
  help: CircleHelp,

  route: Route,

  code: Code2,
  mail: Mail,
  coffee: Coffee,
  close: X,
  menu: Menu,
  reset: RotateCcw,
  map: Map,
  download: Download,
  print: Printer,
  plus: Plus,
  minus: Minus,
  terminal: Terminal,
  check: Check,
  globe: Globe,
  down: ChevronDown,
  send: Send,
}
export const icon = (key: string, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[
    key
  ]
    .map(
      ([tag, props]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')}</svg>`
export const btn = (id: string, label: string, svg = id) =>
  `<button class="circle" data-action="${id}" aria-label="${label}" title="${label}">${icon(svg)}</button>`
