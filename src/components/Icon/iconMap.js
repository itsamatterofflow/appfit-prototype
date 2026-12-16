/**
 * Figma icon name -> Font Awesome icon definition.
 * Pro-only icons in the design use the closest Free icon (noted with "Pro:" comments).
 */
import {
  faArrowLeft,
  faArrowUpRightFromSquare,
  faUserPlus,
  faDivide,
  faMinus,
  faCaretDown,
  faArrowRightFromBracket,
  faArrowTrendDown,
  faArrowTrendUp,
  faBars,
  faBell,
  faBullseye,
  faChartColumn,
  faChartLine,
  faCheck,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faCircleInfo,
  faCirclePlus,
  faCodeBranch,
  faEllipsis,
  faEnvelope,
  faEye,
  faEyeSlash,
  faFilter,
  faGear,
  faHeartPulse,
  faLink,
  faMagnifyingGlass,
  faMoon,
  faPen,
  faPlug,
  faPlus,
  faRotateRight,
  faSackDollar,
  faStar,
  faSun,
  faTrash,
  faTriangleExclamation,
  faUser,
  faUsers,
  faXmark,
  faCalculator,
  faCalendar,
} from '@fortawesome/free-solid-svg-icons';
import {
  faEye as faEyeRegular,
  faEyeSlash as faEyeSlashRegular,
} from '@fortawesome/free-regular-svg-icons';

export const iconMap = {
  // Navigation
  'chart-mixed': faChartColumn, // Pro: chart-mixed
  'chart-line': faChartLine,
  bell: faBell,
  'code-branch': faCodeBranch,
  bullseye: faBullseye,
  gear: faGear,
  'arrow-left': faArrowLeft,
  'Arrow-left': faArrowLeft,
  bars: faBars,
  'sign-out': faArrowRightFromBracket,

  // Metric categories
  users: faUsers,
  'wave-pulse': faHeartPulse, // Pro: wave-pulse
  'envelope-open-dollar': faSackDollar, // Pro: envelope-open-dollar
  calculator: faCalculator,

  // Chevrons / actions
  'chevron-right': faChevronRight,
  'chevron-left': faChevronLeft,
  'chevron-down': faChevronDown,
  add: faPlus,
  plus: faPlus,
  'circle-plus': faCirclePlus,
  'magnifying-glass': faMagnifyingGlass,
  pen: faPen,
  trash: faTrash,
  xmark: faXmark,
  'arrow-up-right-from-square': faArrowUpRightFromSquare,
  'user-plus': faUserPlus,
  minus: faMinus,
  divide: faDivide,
  'caret-down': faCaretDown,
  check: faCheck,
  ellipsis: faEllipsis,
  filter: faFilter,
  link: faLink,
  plug: faPlug,
  refresh: faRotateRight,
  calendar: faCalendar,

  // Status
  'circle-check': faCircleCheck,
  'circle-info': faCircleInfo,
  'triangle-exclamation': faTriangleExclamation,
  'arrow-trend-up': faArrowTrendUp,
  'arrow-trend-down': faArrowTrendDown,
  star: faStar,

  // Forms / misc
  eye: faEyeRegular,
  'eye-slash': faEyeSlashRegular,
  'eye-solid': faEye,
  'eye-slash-solid': faEyeSlash,
  envelope: faEnvelope,
  user: faUser,
  moon: faMoon,
  sun: faSun,
};
