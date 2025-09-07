import admin from 'firebase-admin';
import serviceAccount from '../../config/javaNodeService.json';


admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
})

const notificationOptions = {
    priority: "high",
    timeToLive: 60 * 60 * 24
}



const sendNotification = async (fcmToken, payload) => {
  
    try {
        const filteredTokens = fcmToken.filter(item => ![null, "", undefined].includes(item));
        const result = await admin.messaging().sendToDevice(filteredTokens, payload, notificationOptions);
        
        console.log("Notification sent successfully:", result);

        // Handle individual results
        result.results.forEach((res, index) => {
            if (res.error) {
                console.error(`Error sending notification to token ${filteredTokens[index]}:`, res.error);
                // Handle the error as needed
            } else {
                console.log(`Notification sent successfully to token ${filteredTokens[index]}`);
                // Handle success case
            }
        }); 

        return result;
    } catch (error) {
        console.error("Error sending notification:", error);
        throw error;
    }
}

// sendNotification(["eEh_myKWUufarOF6OFxShb:APA91bFAmPLvtCbz0EQ940xcsU92Dm_GCi0ql6c6kYPH-ieXgi1mlND23vjFYshpe-EgThUXS4nTKOVcCgkGgnNf9WYRqjFS1NCMWQaV3Wlewdudce_2ZZ2zECWrvoTT4tbEM4gW2JYV","eEh_myKWUufarOF6OFxShb:APA91bFAmPLvtCbz0EQ940xcsU92Dm_GCi0ql6c6kYPH-ieXgi1mlND23vjFYshpe-EgThUXS4nTKOVcCgkGgnNf9WYRqjFS1NCMWQaV3Wlewdudce_2ZZ2zECWrvoTT4tbEM4gW2JYV"],{notification: {
//     title: `ssdfsdfsdfsdfsdfsdfsdfs`,
//     body: `by`, 
//   },})
module.exports = {
    sendNotification
};