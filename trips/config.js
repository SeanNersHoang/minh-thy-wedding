// Settings for the trips app.
//
// GOOGLE_CLIENT_ID: an OAuth "Web application" client ID from Google Cloud
//   Console, with https://minhthywedding.com as an Authorized JavaScript origin.
// DRIVE_FOLDER_ID: the shared "Minh & Thy Trips" Drive folder; the app opens the newest trips.json in it.
//
// Neither value is a secret: the client ID only identifies the app, and the
// Drive file can only be read by Google accounts it has been shared with.
window.TRIPS_CONFIG = {
  GOOGLE_CLIENT_ID: "582659468547-ial81keb5v44f2k0mbi3787tn59do9e5.apps.googleusercontent.com",
  DRIVE_FOLDER_ID: "1aHu-nOeDDDKfE0Hd9ycT-2DIyxKjMIVL", // the newest trips.json in here is used
  DRIVE_FILE_ID: "1NBaHIG5XmlND_Abnbph3UQLj8oaycVY8",     // fallback
  // Booking emails forwarded between these two addresses may be read (only if the subject is clearly a booking).
  HOUSEHOLD_EMAILS: ["seannershoang@gmail.com", "thy.ph.do@gmail.com"],
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1aHu-nOeDDDKfE0Hd9ycT-2DIyxKjMIVL"
};
