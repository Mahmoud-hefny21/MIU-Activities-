import { ApplicationQuestionList, InterviewSectionList } from '../components/question-builders.jsx';
import { loadMyAttendance } from '../components/my-attendance.jsx';
import { loadStudentClubs } from '../components/student-clubs.jsx';
import { ApplicationFields } from '../components/application-fields.jsx';
import { ApplicationSlots } from '../components/application-slots.jsx';
import { openApplicationForm, saveStudentProfile, startEditingMyForm } from '../components/application-editor.jsx';
import { ClubProfile } from '../components/club-profile.jsx';
import { mountInHost } from '../mount.jsx';
import { initializeHomeCalendar } from '../components/home-calendar.jsx';
import { updateEventsSlideshow } from '../components/events-slideshow.jsx';
import { loadMyForms, rememberMyForm } from '../components/my-forms.jsx';
import { updateTodayEvents } from '../components/today-events.jsx';
import { updateClubGrid } from '../components/club-grid.jsx';
import { updateClubFilters } from '../components/club-filters.jsx';
import { updateFeaturedClubs } from '../components/featured-clubs.jsx';
import { updateHomepageClubStats } from '../components/homepage-club-stats.jsx';
import { loadHomepageSettings } from '../components/homepage-copy.jsx';

window.loadHomepageSettings = loadHomepageSettings;
window.updateHomepageClubStats = updateHomepageClubStats;
window.updateFeaturedClubs = updateFeaturedClubs;
window.updateClubFilters = updateClubFilters;
window.updateClubGrid = updateClubGrid;
window.updateTodayEvents = updateTodayEvents;
window.loadStudentForms = loadMyForms;
window.rememberStudentForm = rememberMyForm;
window.updateEventsSlideshow = updateEventsSlideshow;
document.addEventListener('DOMContentLoaded', initializeHomeCalendar, { once: true });
window.mountClubProfile = (host, club) => mountInHost(host, <ClubProfile club={club} />);
window.applicationEditor = { open: openApplicationForm, startEdit: startEditingMyForm };
window.saveStudentProfile = saveStudentProfile;
window.mountApplicationFields = (host, fields) => mountInHost(host, <ApplicationFields fields={fields} />);
window.mountApplicationSlots = (host, slots, currentId, currentLabel) => mountInHost(host,
  <ApplicationSlots slots={slots} currentId={currentId} currentLabel={currentLabel} />
);
window.loadStudentClubs = loadStudentClubs;
window.loadMyAttendance = loadMyAttendance;
window.mountApplicationQuestionList = (host, fields, optionLimit) => mountInHost(host, <ApplicationQuestionList fields={fields} optionLimit={optionLimit} />);
window.mountInterviewSectionList = (host, sections, questionLimit, optionLimit) => mountInHost(host,
  <InterviewSectionList sections={sections} questionLimit={questionLimit} optionLimit={optionLimit} />
);
