import { loadMyForms, rememberMyForm } from '../components/my-forms.jsx';
import { updateTodayEvents } from '../components/today-events.jsx';
import { updateClubGrid } from '../components/club-grid.jsx';
import { updateClubFilters } from '../components/club-filters.jsx';
import { updateFeaturedClubs } from '../components/featured-clubs.jsx';
import { updateStudentNextEvent } from '../components/student-next-event.jsx';
import { updateHomepageClubStats } from '../components/homepage-club-stats.jsx';
import { loadHomepageSettings } from '../components/homepage-copy.jsx';

window.loadHomepageSettings = loadHomepageSettings;
window.updateHomepageClubStats = updateHomepageClubStats;
window.updateStudentNextEvent = updateStudentNextEvent;
window.updateFeaturedClubs = updateFeaturedClubs;
window.updateClubFilters = updateClubFilters;
window.updateClubGrid = updateClubGrid;
window.updateTodayEvents = updateTodayEvents;
window.loadStudentForms = loadMyForms;
window.rememberStudentForm = rememberMyForm;
