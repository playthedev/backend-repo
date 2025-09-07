import Joi from "joi";
const { joiPasswordExtendCore } = require("joi-password");
const joiPassword = Joi.extend(joiPasswordExtendCore);
import Mongoose from "mongoose";
import _ from "lodash";
import config from "config";
require("dotenv").config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);


import apiError from "../../../../helper/apiError";
import response from "../../../../../assets/response";
import bcrypt from "bcryptjs";
import responseMessage from "../../../../../assets/responseMessage";
import commonFunction from "../../../../helper/util";
import jwt from "jsonwebtoken";
// import status from "../../../../enums/status";
import speakeasy from "speakeasy";
import userType from "../../../../enums/userType";
const secret = speakeasy.generateSecret({ length: 10 });
const { Country, State, City } = require("country-state-city");
const city = require("../../../../helper/cities.json");
const state = require("../../../../helper/states.json");
const country = require("../../../../helper/countriesWithCode (1).json");
// import { notificationServices } from "../../services/notification";
// const { notificationCreate, notificationList } = notificationServices;
// import { serviceProvidersServices } from "../../services/serviceProvider";
// const {
//   serviceProvidersFind,
//   serviceProvidersCreate,
//   serviceProvidersData,
//   serviceProvidersList,
//   serviceProvidersUpdate,
//   bultiUpdateserviceProviders,
//   deleteserviceProviders,
//   serviceProvidersUpdateOne,
// } = serviceProvidersServices;
import mongoose from "mongoose";

import { userServices } from "../../services/user";
// const {
//   userCheck,
//   paginateSearch,
//   insertManyUser,
//   createAddress,
//   checkUserExists,
//   emailMobileExist,
//   paginateMemberSearch,
//   findAllUsers,
//   createUser,
//   findUser,
//   updateUser,
//   findWatchLater,
//   createWatchLater,
//   paginateWatchLater,
//   generatePassword,
//   updateUserById,
//   checkSocialLogin,
//   findUser1,
//   individualVsOrganizationWorkGraph,
//   mediaAnalysisGraph,
//   mediaDownloadsGraph,
//   getPortfolio,
//   getAffiliatedMembers,
//   getAffiliatedMember,
// } = userServices;

// import { buyPlanServices } from "../../services/buyPlans";
// import { mediaServices } from "../../services/media";
// const { findMedia } = mediaServices;
const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
// const {
//   createbuyPlans,
//   findbuyPlan,
//   findbuyPlanlist,
//   updatebuyPlan,
//   findCreatorsPlan,
//   updateSubscription,
// } = buyPlanServices;
// import { InviteServices } from "../../services/invite";
// const {
//   createInvite,
//   countInvite,
//   deleteInvite,
//   listAllInvite,
//   updateInvite,
//   findInvite,
//   inviteList,
//   inviteListAdminWithPagination,
// } = InviteServices;
// import { commissionServices } from "../../services/commission";
// const { findPoint } = commissionServices;

// import { transactionServices } from "../../services/transactionService";
// const {
//   addTransaction,
//   findTransaction,
//   transactionListAll,
//   updateTransaction,
//   deleteTransaction,
//   transactionList,
// } = transactionServices;

// import { creatorServices } from "../../services/creator";
// const {
//   creatorFind,
//   creatorCreate,
//   creatorData,
//   creatorList,
//   creatorUpdate,
//   bultiUpdateBanners,
//   deleteBanners,
//   paginateSearcCreator,
// } = creatorServices;

export class userController {
  
}

export default new userController();
