export const getGmailToken = () =>
  new Promise((resolve, reject) => {
    
    google.accounts.oauth2.initTokenClient({
      client_id: "434930065915-b3seeakeph03ep9stedks0oc8fesl4h0.apps.googleusercontent.com", 
      scope: "https://www.googleapis.com/auth/gmail.readonly",
      callback: (response) => {
        if (response && response.access_token) {
          resolve(response.access_token);
        } else {
          reject("No access token received");
        }
      },
    }).requestAccessToken();
  });
