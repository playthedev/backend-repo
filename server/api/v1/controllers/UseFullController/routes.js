import Express from "express";
import controller from "./controller";
import auth from "../../../../helper/auth";
import upload from "../../../../helper/uploadHandler";

export default Express.Router()
  .get("/creatorsList", controller.creatorsList)
  .get("/updateSubscriptionData", controller.updateSubscriptionData)
  .put("/resendOtp", controller.resendOtp)
  .get("/updateData", controller.updateData)
  .patch("/verifyOTP", controller.verifyOTP)
  .get("/getCountry", controller.getCountry)
  .get("/viewMemberProfile", controller.viewMemberProfile)
  .get("/states/:country", controller.getStates)
  .get("/getCities/:country/:state", controller.getCities)
  .use(upload.uploadFile)
  .post("/uploadImage", controller.uploadImage)
  .post("/uploadFiles", controller.uploadFiles)
  .get("/getCountryStateCity", controller.getCountryStateCity)
  .post("/userSignUp", controller.userSignUp)
  .post("/userLogin", controller.userLogin)
  .put("/updateStep2", controller.updateStep2)
  .put("/updateStepMobile2", controller.updateStepMobile2)
  .put("/updateStep3", controller.updateStep3)
  .put("/forgotPassword", controller.forgotPassword)

  .use(auth.verifyToken)
  .post("/logout", controller.logout)

  .get("/getTransaction", controller.getTransaction)

  .get("/transactionList", controller.transactionList)
  .get("/transactionListAdmin", controller.transactionListAdmin)
  .get("/getCommisionAmount", controller.getCommisionAmount)
  .get("/listAffilate", controller.listAffilate)
  .get("/adminListAffilate", controller.adminListAffilate)

  .post("/addMember", controller.addMember)
  .get("/getAffiliatedMembers", controller.getAffiliatedMembers)
  .get("/getAffiliatedMember", controller.getAffiliatedMember)
  .put("/blockUnblockAffiliate", controller.blockUnblockAffiliate)
  .put("/deleteAffiliate", controller.deleteAffiliate)



  .put("/updateMember", controller.updateMember)
  .get("/listMember", controller.listMember)
  .delete("/deleteAffilate", controller.deleteAffilate)

  .get("/getProfile", controller.getProfile)
  .get("/getPortfolio", controller.getPortfolio)
  .post("/resetPassword", controller.resetPassword)
  .post("/buyPlan", controller.buyPlan)
  //Create a API for the Feedback & Ratings listing static
  

  //addToWatchLater
  .post("/addToWatchLater", controller.addToWatchLater)
  .get("/watchLaterList", controller.watchLaterList)

  // list all documents
  .get("/listAllDocuments", controller.listAllDocuments)

  //Graph
  .get("/individualVsOrganizationWorkGraph", controller.individualVsOrganizationWorkGraph)
  .get("/mediaAnalysisGraph", controller.mediaAnalysisGraph)
  .get("/mediaDownloadsGraph", controller.mediaDownloadsGraph)

  .use(upload.uploadFile)

  .put("/editAdminProfile", controller.editAdminProfile)
  .put("/editUserProfile", controller.editUserProfile)
  .patch("/updateUserProfile", controller.updateuser)
  .post("/subAdminSignUp", controller.subAdminSignUp)
  .get("/listSubAdmin", controller.listSubAdmin)



