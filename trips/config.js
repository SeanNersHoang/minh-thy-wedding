// Settings for the trips app.
//
// GOOGLE_CLIENT_ID: an OAuth "Web application" client ID from Google Cloud
//   Console, with https://minhthywedding.com as an Authorized JavaScript origin.
// DRIVE_FILE_ID: the trips.json file in the shared "Minh & Thy Trips" Drive folder.
//
// Neither value is a secret: the client ID only identifies the app, and the
// Drive file can only be read by Google accounts it has been shared with.
window.TRIPS_CONFIG = {
  GOOGLE_CLIENT_ID: "PASTE_CLIENT_ID_HERE.apps.googleusercontent.com",
  DRIVE_FILE_ID: "1cFZ5KVQ-rvsaeZTsfFmG7GcfCafCzZiJ",
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1aHu-nOeDDDKfE0Hd9ycT-2DIyxKjMIVL"
};
