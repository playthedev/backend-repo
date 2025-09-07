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
import { notificationServices } from "../../services/notification";
const { notificationCreate, notificationList } = notificationServices;
import { serviceProvidersServices } from "../../services/serviceProvider";
const {
  serviceProvidersFind,
  serviceProvidersCreate,
  serviceProvidersData,
  serviceProvidersList,
  serviceProvidersUpdate,
  bultiUpdateserviceProviders,
  deleteserviceProviders,
  serviceProvidersUpdateOne,
} = serviceProvidersServices;
import mongoose from "mongoose";

import { userServices } from "../../services/user";
const {
  userCheck,
  paginateSearch,
  insertManyUser,
  createAddress,
  checkUserExists,
  emailMobileExist,
  paginateMemberSearch,
  findAllUsers,
  createUser,
  findUser,
  updateUser,
  findWatchLater,
  createWatchLater,
  paginateWatchLater,
  generatePassword,
  updateUserById,
  checkSocialLogin,
  findUser1,
  individualVsOrganizationWorkGraph,
  mediaAnalysisGraph,
  mediaDownloadsGraph,
  getPortfolio,
  getAffiliatedMembers,
  getAffiliatedMember,
} = userServices;

import { buyPlanServices } from "../../services/buyPlans";
import { mediaServices } from "../../services/media";
const { findMedia } = mediaServices;
const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const {
  createbuyPlans,
  findbuyPlan,
  findbuyPlanlist,
  updatebuyPlan,
  findCreatorsPlan,
  updateSubscription,
} = buyPlanServices;
import { InviteServices } from "../../services/invite";
const {
  createInvite,
  countInvite,
  deleteInvite,
  listAllInvite,
  updateInvite,
  findInvite,
  inviteList,
  inviteListAdminWithPagination,
} = InviteServices;
import { commissionServices } from "../../services/commission";
const { findPoint } = commissionServices;

import { transactionServices } from "../../services/transactionService";
const {
  addTransaction,
  findTransaction,
  transactionListAll,
  updateTransaction,
  deleteTransaction,
  transactionList,
} = transactionServices;

import { creatorServices } from "../../services/creator";
const {
  creatorFind,
  creatorCreate,
  creatorData,
  creatorList,
  creatorUpdate,
  bultiUpdateBanners,
  deleteBanners,
  paginateSearcCreator,
} = creatorServices;

export class userController {
  /**
   * @swagger
   * /user/userSignUp:
   *   post:
   *     summary: User SignUP
   *     tags:
   *       - USER
   *     description: userSignUp
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: userSignUp
   *         description: userSignUp
   *         in: body
   *         required: true
   *         schema:
   *           $ref: '#/definitions/userSignUp'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async userSignUp(req, res, next) {
    const validationSchema = Joi.object({
      firstName: Joi.string().optional(),
      lastName: Joi.string().optional(),
      userName: Joi.string().optional(),
      email: Joi.string().optional(),
      mobileNumber: Joi.string().optional(),
      password: joiPassword
        .string()
        .minOfSpecialCharacters(1)
        .minOfLowercase(1)
        .minOfUppercase(1)
        .minOfNumeric(1)
        .noWhiteSpaces()
        .min(8)
        .messages({
          "password.minOfUppercase":
            "password should contain at least {#min} uppercase character",
          "password.minOfSpecialCharacters":
            "password should contain at least {#min} special character",
          "password.minOfLowercase":
            "password should contain at least {#min} lowercase character",
          "password.minOfNumeric":
            "password should contain at least {#min} numeric character",
          "password.noWhiteSpaces": "password should not contain white spaces",
          "password.min": "password length must be password",
        }),
      country: Joi.string().optional(),
      state: Joi.string().optional(),
      city: Joi.string().optional(),
      address: Joi.string().optional(),
      dateOfBirth: Joi.string().optional(),
      gender: Joi.string().optional(),
      invitationCode: Joi.string().optional().allow(""),
      userType: Joi.string().optional(), // 1 for individual, 2 for Organization, 3 for Media Consumer

      associatedMemberDetails: Joi.any().optional(),
      organizationName: Joi.string().optional(),
      organizationLogo: Joi.string().optional(),
      postalCode: Joi.string().optional(),
      physicalAddress: Joi.string().optional(),
      descriptionOrganization: Joi.string().optional(),
      descriptionOrganizationMedia: Joi.string().optional(),
      officialEmailId: Joi.string().optional(),
      officialPhoneNo: Joi.string().optional(),
      skills: Joi.string().optional(),
      subscribePlan: Joi.string().optional(),
      describeExperience: Joi.string().optional(),
      portfolio: Joi.string().optional().allow(""),
      isProvider: Joi.boolean().optional(),
    });
    try {
      let validatedBody = await validationSchema.validateAsync(req.body);
      console.log(validatedBody);
      if (!validatedBody.email) {
        throw apiError.badRequest("Email is required");
      }
      validatedBody.email = validatedBody.email.toLowerCase();

      // Continue with further operations
      let userResultNew = await findUser({
        email: validatedBody.email,
        status: { $ne: status.DELETE },
      });
      console.log(userResultNew);
      if (userResultNew && userResultNew.isAccountCreated == true) {
        throw apiError.notFound(responseMessage.EMAIL_ALREADY_EXIST);
      }
      let userMob = await findUser({
        mobileNumber: validatedBody.mobileNumber,
        status: { $ne: status.DELETE },
      });
      if (userMob && userMob.isAccountCreated == true) {
        throw apiError.notFound(responseMessage.MOBILE_ALREADY_EXIST);
      }
      let userNameResult = await findUser({
        userName: validatedBody.userName,
        status: { $ne: status.DELETE },
      });
      if (userNameResult && userNameResult.isAccountCreated == true) {
        throw apiError.notFound(responseMessage.USERNAME_ALREADY_EXISTS);
      }
      validatedBody.email = validatedBody.email.toLowerCase();
      validatedBody.password = bcrypt.hashSync(validatedBody.password);
      let referralCodeGenerate = commonFunction.getReferralCode();
      validatedBody.referralCode = referralCodeGenerate;
      let point;
      if (validatedBody.invitationCode) {
        let commissionData = await findPoint({
          status: { $ne: status.DELETE },
        });
        point = commissionData.points;

        let userResult = await findUser({
          referralCode: validatedBody.invitationCode,
        });
        if (!userResult) {
          throw apiError.notFound(responseMessage.INVALID_INVITATION_CODE);
        }
        var referralId = userResult._id;

        // let inviteData = await findInvite({ email: validatedBody.email });
        // if (!inviteData) {
        //     throw apiError.notFound(responseMessage.EMAIL_NOT_EXIST);
        // }
        let commissionAmount =
          parseFloat(userResult.commissionAmount) + parseFloat(point);
        let updateResult = await updateUser(
          { _id: userResult._id },
          { commissionAmount: commissionAmount }
        );
      }
      // const sendMail = await commonFunction.sendEmailOnBlock(validatedBody.associatedMemberDetails.emailId, "You have been added to the organization");
      if (
        validatedBody.userType === "ORGANIZATION" ||
        validatedBody.userType === "MEDIACONSUMER" ||
        validatedBody.isProvider === false
      ) {
        validatedBody.otp = commonFunction.getOTP();
        validatedBody.otpTime = new Date().getTime() + 300000;
        validatedBody.otpVerified = false;
        validatedBody.isAccountCreated = true;
        await commonFunction.sendEmailOtp(
          validatedBody.email,
          validatedBody.otp
        );
      }
      let insertUser = await createUser(validatedBody);
      if (userResultNew) {
        if (validatedBody.invitationCode) {
          const result = await createInvite({
            email: validatedBody.email,
            userId: insertUser._id,
            referralId: referralId,
            commissionAmount: point,
            status: status.ACTIVE,
          });
        }
        let updateResult = await updateUser(
          { _id: userResultNew._id },
          validatedBody
        );
        return res.json(
          new response(updateResult, responseMessage.USER_CREATED)
        );
      } else {
        if (validatedBody.userType == userType.ORGANIZATION) {
          validatedBody.isAccountCreated = true;
        }

        if (validatedBody.invitationCode) {
          const result = await createInvite({
            email: validatedBody.email,
            userId: insertUser._id,
            referralId: referralId,
            commissionAmount: point,
            status: status.ACTIVE,
          });
        }
        return res.json(new response(insertUser, responseMessage.USER_CREATED));
      }
    } catch (error) {
      console.log("Error", error);
      return next(error);
    }
  }

  async subAdminSignUp(req, res, next) {
    // Define validation schema for sub-admin signup
    const validationSchema = Joi.object({
      userName: Joi.string().required(),
      email: Joi.string().email().required(),
      mobileNumber: Joi.string().required(),
      subAdminPermission: Joi.object({
        userManagement: Joi.boolean().default(false),
        jobManagement: Joi.boolean().default(false),
        advertisementManagement: Joi.boolean().default(false),
        projectManagement: Joi.boolean().default(false),
        transactionManagement: Joi.boolean().default(false),
        mediaManagement: Joi.boolean().default(false),
        contractManagement: Joi.boolean().default(false),
        ussdManagement: Joi.boolean().default(false),
affiliateManagement:Joi.boolean().default(false),
        walletManagement: Joi.boolean().default(false),

        myAccount: Joi.boolean().default(false),
        chat: Joi.boolean().default(false),
      }).required(),
    });

    try {
      // Validate request body
      const validatedBody = await validationSchema.validateAsync(req.body);

      // Check if email already exists
      const existingUserByEmail = await findUser({
        email: validatedBody.email,
        status: { $ne: status.DELETE },
      });
      if (existingUserByEmail && existingUserByEmail.isAccountCreated) {
        throw apiError.badRequest(responseMessage.EMAIL_ALREADY_EXIST);
      }

      // Check if mobile number already exists
      const existingUserByMobile = await findUser({
        mobileNumber: validatedBody.mobileNumber,
        status: { $ne: status.DELETE },
      });
      if (existingUserByMobile && existingUserByMobile.isAccountCreated) {
        throw apiError.badRequest(responseMessage.MOBILE_ALREADY_EXIST);
      }

      // Check if username already exists
      const existingUserByUsername = await findUser({
        userName: validatedBody.userName,
        status: { $ne: status.DELETE },
      });
      if (existingUserByUsername && existingUserByUsername.isAccountCreated) {
        throw apiError.badRequest(responseMessage.USERNAME_ALREADY_EXISTS);
      }

      const generatedPassword = `Peter@${await generatePassword()}`;

      // Set default values for sub-admin
      validatedBody.isAccountCreated = true;
      validatedBody.otpVerified = true; // Assuming sub-admins don't need OTP verification
      validatedBody.referralCode = commonFunction.getReferralCode();
      validatedBody.password = bcrypt.hashSync(generatedPassword, 10);
      validatedBody.userType = userType.SUBADMIN;
      validatedBody.status = status.ACTIVE;
      validatedBody.parent = req.userId;


      // Create sub-admin
      const createdSubAdmin = await createUser(validatedBody);
      await commonFunction.sendEmailSubAdminLogin(
        validatedBody.email,
        generatedPassword
      );

      // Return success response
      return res.json(
        new response(createdSubAdmin, responseMessage.SUB_ADMIN_CREATED)
      );
    } catch (error) {
      console.error("Error in subAdminSignUp:", error);
      return next(error);
    }
  }

  async listSubAdmin(req,res,next){


    try {
      let userResult = await findUser({
        _id: req.userId,
        status: { $ne: status.DELETE },
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      let subAdminResult = await findAllUsers({
        parent: req.userId,
        status: { $ne: status.DELETE },
        userType:  userType.SUBADMIN,
      });

      return res.json(
        new response({ subAdminResult }, responseMessage.SUB_ADMIN_LISTED)
      );
    } catch (error) {
      return next(error);
    }
  }
  async updateuser(req, res, next) {
    try {
      let validatedBody = req.body;
      let userResult = await findUser({
        _id: req.userId,
        status: { $ne: status.DELETE },
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      let updateResult = await updateUser({ _id: req.userId }, validatedBody);
      return res.json(
        new response({ updateResult }, responseMessage.USER_UPDATED)
      );
    } catch (error) {
      return next(error);
    }
  }

  // create a update api for user
  /**
   * @swagger
   * /user/updateStep2:
   *   put:
   *     tags:
   *       - USER
   *     description: updateUser
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: _id
   *         description: user_id
   *         in: query
   *         required: true
   *       - name: updateUser
   *         description: updateUser
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateStep2'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async updateStep2(req, res, next) {
    const validationSchema = Joi.object({
      nationalID: Joi.object({
        nationalIdName: Joi.string().optional(),
        nationalIdURL: Joi.string().optional(),
      }).optional(),
      taxPin: Joi.object({
        taxPinNo: Joi.string().optional(),
        taxPinURL: Joi.string().optional(),
      }).optional(),
      goodConductCart: Joi.object({
        goodConductCartNo: Joi.string().optional(),
        goodConductCartURL: Joi.string().optional(),
      }).optional(),
      recommendation: Joi.object({
        recommendationLetter: Joi.string().optional(),
        recommendationLetterUrl: Joi.string().optional(),
      }).optional(),
    });

    try {
      let validatedBody = await validationSchema.validateAsync(req.body);
      let userResult = await findUser({
        _id: req.query._id,
        status: { $ne: status.DELETE },
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      if (validatedBody.nationalID) {
        validatedBody.nationalID.nationalIdURL =
          await commonFunction.getImageUrl(
            validatedBody.nationalID.nationalIdURL
          );
        userResult.nationalID.push(validatedBody.nationalID);
      }

      if (validatedBody.taxPin) {
        validatedBody.taxPin.taxPinURL = await commonFunction.getImageUrl(
          validatedBody.taxPin.taxPinURL
        );
        userResult.taxPin.push(validatedBody.taxPin);
      }

      if (validatedBody.goodConductCart) {
        validatedBody.goodConductCart.goodConductCartURL =
          await commonFunction.getImageUrl(
            validatedBody.goodConductCart.goodConductCartURL
          );
        userResult.goodConductCart.push(validatedBody.goodConductCart);
      }

      if (validatedBody.recommendation) {
        validatedBody.recommendation.recommendationLetterUrl =
          await commonFunction.getImageUrl(
            validatedBody.recommendation.recommendationLetterUrl
          );
        userResult.recommendation.push(validatedBody.recommendation);
      }

      let updateResult = await updateUser({ _id: req.query._id }, userResult);
      return res.json(
        new response({ updateResult }, responseMessage.USER_UPDATED)
      );
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/updateStepMobile2:
   *   put:
   *     tags:
   *       - USER
   *     description: updateUser
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: _id
   *         description: user_id
   *         in: query
   *         required: true
   *       - name: updateUser
   *         description: updateUser
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateStep2'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async updateStepMobile2(req, res, next) {
    const validationSchema = Joi.object({
      nationalID: Joi.object({
        nationalIdName: Joi.string().optional(),
        nationalIdURL: Joi.string().optional(),
      }).optional(),
      taxPin: Joi.object({
        taxPinNo: Joi.string().optional(),
        taxPinURL: Joi.string().optional(),
      }).optional(),
      goodConductCart: Joi.object({
        goodConductCartNo: Joi.string().optional(),
        goodConductCartURL: Joi.string().optional(),
      }).optional(),
      recommendation: Joi.object({
        recommendationLetter: Joi.string().optional(),
        recommendationLetterUrl: Joi.string().optional(),
      }).optional(),
    });

    try {
      let validatedBody = await validationSchema.validateAsync(req.body);
      let userResult = await findUser({
        _id: req.query._id,
        status: { $ne: status.DELETE },
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      if (validatedBody.nationalID) {
        validatedBody.nationalID.nationalIdURL =
          await commonFunction.getSecureUrl(
            validatedBody.nationalID.nationalIdURL
          );
        userResult.nationalID.push(validatedBody.nationalID);
      }

      if (validatedBody.taxPin) {
        validatedBody.taxPin.taxPinURL = await commonFunction.getSecureUrl(
          validatedBody.taxPin.taxPinURL
        );
        userResult.taxPin.push(validatedBody.taxPin);
      }

      if (validatedBody.goodConductCart) {
        validatedBody.goodConductCart.goodConductCartURL =
          await commonFunction.getSecureUrl(
            validatedBody.goodConductCart.goodConductCartURL
          );
        userResult.goodConductCart.push(validatedBody.goodConductCart);
      }

      if (validatedBody.recommendation) {
        validatedBody.recommendation.recommendationLetterUrl =
          await commonFunction.getSecureUrl(
            validatedBody.recommendation.recommendationLetterUrl
          );
        userResult.recommendation.push(validatedBody.recommendation);
      }

      let updateResult = await updateUser({ _id: req.query._id }, userResult);
      return res.json(
        new response({ updateResult }, responseMessage.USER_UPDATED)
      );
    } catch (error) {
      return next(error);
    }
  }

  //create  a updateStep3 API
  /**
   * @swagger
   * /user/updateStep3:
   *   put:
   *     tags:
   *       - USER
   *     description: updateUser
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: _id
   *         description: user_id
   *         in: query
   *         required: true
   *       - name: updateUser
   *         description: updateUser
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateStep3'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async updateStep3(req, res, next) {
    const validationSchema = Joi.object({
      higherEducationalInstitution: Joi.string().optional(),
      educationLevel: Joi.string().optional(),
      professionalTraining: Joi.array()
        .items(
          Joi.object({
            courseName: Joi.string().required(),
            courseUrl: Joi.string().uri().optional().allow(""),
          })
        )
        .optional(),
      experience: Joi.object({
        experienceUrl: Joi.string().uri().optional().allow(""),
        experienceDescribtion: Joi.string().required(),
      }).optional(),
      skills: Joi.string().optional(),
      serviceType: Joi.string().optional(),
      subscribePlan: Joi.string().optional(),
      isProvider: Joi.boolean().optional(),
    });

    try {
      let validatedBody = await validationSchema.validateAsync(req.body);
      let userResult = await findUser({
        _id: req.query._id,
        status: { $ne: status.DELETE },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      if (validatedBody.educationExpertise) {
        userResult.educationExpertise = validatedBody.educationExpertise;
      }

      if (validatedBody.educationLevel) {
        userResult.educationLevel = validatedBody.educationLevel;
      }

      if (validatedBody.higherEducationalInstitution) {
        userResult.higherEducationalInstitution =
          validatedBody.higherEducationalInstitution;
      }

      if (validatedBody.professionalTraining) {
        // Initialize professionalTraining array if not already present
        userResult.professionalTraining = userResult.professionalTraining || [];

        for (const training of validatedBody.professionalTraining) {
          if (training.courseUrl) {
            training.courseUrl = await commonFunction.getImageUrl(
              training.courseUrl
            );
          }
          // Push the new professional training data into the array
          userResult.professionalTraining.push(training);
        }
      }

      if (validatedBody.experience) {
        if (validatedBody.experience.experienceUrl) {
          validatedBody.experience.experienceUrl =
            await commonFunction.getImageUrl(
              validatedBody.experience.experienceUrl
            );
        }
        // Initialize experience array if not already present
        userResult.experience = userResult.experience || [];
        // Push the new experience data into the array
        userResult.experience.push(validatedBody.experience);
      }

      if (validatedBody.skills) {
        userResult.skills = validatedBody.skills;
      }

      if (validatedBody.serviceType) {
        userResult.serviceType = validatedBody.serviceType;
      }

      if (validatedBody.subscribePlan) {
        userResult.subscribePlan = validatedBody.subscribePlan;
      }
      userResult.email = userResult.email;
      console.log(
        "🚀 ~ userController ~ updateStep3 ~  validatedBody.email:",
        userResult.email
      );
      userResult.otp = commonFunction.getOTP();
      userResult.otpTime = new Date().getTime() + 300000;
      userResult.otpVerified = false;
      userResult.isAccountCreated = true;
      await commonFunction.sendEmailOtp(userResult.email, userResult.otp);
      let updateResult = await updateUser({ _id: req.query._id }, userResult);
      await notificationCreate({
        userId: updateResult._id,
        title: "Account Created",
        body: `Hi ${updateResult.name} your account has been created successfully`,
        currentTime: new Date().toISOString(),
        currentDay: daysOfWeek[new Date().getDay()],
      });
      return res.json(new response(updateResult, responseMessage.USER_UPDATED));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/userLogin:
   *   post:
   *     tags:
   *       - USER
   *     description: login with email and password
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: login
   *         description: login
   *         in: body
   *         required: true
   *         schema:
   *           $ref: '#/definitions/userLogin'
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async userLogin(req, res, next) {
    var validationSchema = Joi.object({
      email: Joi.string().required(),
      password: Joi.string().required(),
      deviceToken: Joi.string().allow("").optional(),
      webToken: Joi.string().allow("").optional(),
      deviceType: Joi.string().allow("").optional(),
    });
    try {
      if (req.body.email) {
        req.body.email = req.body.email.toLowerCase();
      }
      const validatedBody = await validationSchema.validateAsync(req.body);
      const { email, password } = validatedBody;
      let user = await findUser({
        email: email.toLowerCase(),
        status: { $ne: status.DELETE },
        isAccountCreated: true,
      });

      

      if (user.status == status.BLOCK) {
        throw apiError.badRequest(responseMessage.BLOCK_BY_ADMIN);
      }
      if (user.userType == "ADMIN") {
        throw apiError.badRequest(responseMessage.UNAUTHORIZED);
      }
      if (user.userType != "MEMBER" && user.otpVerified == false) {
        throw apiError.badRequest(responseMessage.OTP_NOT_VERIFIED);
      }

      if (!user.password || !bcrypt.compareSync(password, user.password)) {
        throw apiError.invalid(responseMessage.INVALID_PASSWORD);
      }

      const token = await commonFunction.getToken({
        id: user._id,
        email: user.email,
        userType: user.userType,
      });
      let obj = {
        _id: user._id,
        email: user.email,
        userType: user.userType,
        token: token,
        status: user.status,
        userName: user.userName,
        otpVerified: user.otpVerified,
        deviceToken: user.deviceToken,
        webToken: user.webToken,
        deviceType: user.deviceType,
        lastlogin: new Date(),
      };
      const updateResult = await updateUser(
        { _id: user._id },
        {
          deviceToken: validatedBody.deviceToken,
          deviceType: validatedBody.deviceType,
          webToken: validatedBody.webToken,
          lastlogin: new Date(),
        }
      );
      // await notificationCreate({
      //   userId: updateResult._id,
      //   title: "User Login",
      //   body: `User has been logged in successfully`,
      //   currentTime: new Date().toISOString(),
      //   currentDay: daysOfWeek[new Date().getDay()],
      // });
      return res.json(new response(obj, responseMessage.LOGIN));
    } catch (error) {
      console.log(error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getProfile:
   *   get:
   *     summary: User getProfile
   *     tags:
   *       - USER
   *     description: getProfile
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: User token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Login successfully.
   *       404:
   *         description: Incorrect login credential provided.
   *       501:
   *         description: User not found.
   */
  async getProfile(req, res, next) {
    try {
      let userResult = await findUser({
        _id: req.userId,
        status: { $ne: status.DELETE },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      return res.json(
        new response(userResult, responseMessage.PROFILE_FETCHED)
      );
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getPortfolio:
   *   get:
   *     summary: getPortfolio
   *     tags:
   *       - USER
   *     description: getPortfolio
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: User token
   *         in: header
   *         required: true
   *       - name: userID
   *         description: userID to fetch portfolio
   *         in: query
   *         required: true
   *     responses:
   *       200:
   *         description: PORTFOLIO_FETCHED.
   *       404:
   *         description: Incorrect login credential provided.
   *       501:
   *         description: User not found.
   */
  async getPortfolio(req, res, next) {
    const validationSchema = Joi.object({
      userID: Joi.string().optional(),
    });
    try {
      let validatedBody = await validationSchema.validateAsync(req.body);
      let userResult = await findUser({
        _id: req.userId,
        status: { $ne: status.DELETE },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const portfolio = await getPortfolio({ _id: validatedBody.userID });
      return res.json(
        new response(portfolio, responseMessage.PORTFOLIO_FETCHED)
      );
    } catch (error) {
      return next(error);
    }
  }
  /**
   * @swagger
   * /user/updateData:
   *   get:
   *     summary: Update the subscriber list
   *     tags:
   *       - RATINGS
   *     description: Update the subscriber list
   *     produces:
   *       - application/json
   *     responses:
   *       200:
   *         description: Login successfully.
   *       404:
   *         description: Incorrect login credential provided.
   *       501:
   *         description: User not found.
   */
  async updateData(req, res, next) {
    try {
      let result = await updateSubscription();
      return res.json(new response(result, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/editUserProfile:
   *   put:
   *     tags:
   *       - USER
   *     description: editUserProfile
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: updateProfile
   *         description: updateProfile
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateProfile'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async editUserProfile(req, res, next) {
    let validationSchema = Joi.object({
      firstName: Joi.string().optional(),
      lastName: Joi.string().optional(),
      email: Joi.string().optional(),
      mobileNumber: Joi.string().optional(),
      address: Joi.string().optional(),
      profilePic: Joi.string().optional(),
      accountHolderName: Joi.string().optional(),
      bankName: Joi.string().optional(),
      accountNumber: Joi.string().optional(),
      accountType: Joi.string().optional(),
      accountIFSC: Joi.string().optional(),
    });

    try {
      let validatedBody = await validationSchema.validateAsync(req.body);

      let userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      if (validatedBody.profilePic) {
        try {
          validatedBody.profilePic = await commonFunction.getImageUrl(
            validatedBody.profilePic
          );
        } catch (error) {
          // Handle error when getting image URL
          throw apiError.notFound(responseMessage.IMAGE_UPLOAD_FAIELED);
        }
      }

      let updateResult = await updateUser({ _id: req.userId }, validatedBody);
      console.log();

      if (validatedBody.profilePic) {
        let newData = await serviceProvidersUpdateOne(
          { userId: req.userId },
          { profilePic: validatedBody.profilePic }
        );
        console.log(newData, "dfgjfgjdflgjdfhrtoyrt");
      }
      const title = "Account Updated";
      const body = `Hi ${userResult.name}, your profile has been updated successfully`;
      await notificationCreate({
        userId: userResult._id,
        title: title,
        imageUrl: validatedBody.profilePic,
        body: body,
        currentTime: new Date().toISOString(),
        currentDay: daysOfWeek[new Date().getDay()],
      });
      return res.json(new response(updateResult, responseMessage.USER_UPDATED));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/editAdminProfile:
   *   put:
   *     tags:
   *       - USER
   *     description: editUserProfile
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: updateProfile
   *         description: updateProfile
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateProfile'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async editAdminProfile(req, res, next) {
    let validationSchema = Joi.object({
      firstName: Joi.string().optional(),
      lastName: Joi.string().optional(),
      email: Joi.string().optional(),
      mobileNumber: Joi.string().optional(),
      address: Joi.string().optional(),
      profilePic: Joi.string().optional(),
    });

    try {
      let validatedBody = await validationSchema.validateAsync(req.body);

      let userResult = await findUser({
        _id: req.userId,
        userType: { $in: [userType.ADMIN, userType.SUBADMIN] },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      if (validatedBody.profilePic) {
        try {
          validatedBody.profilePic = await commonFunction.getImageUrl(
            validatedBody.profilePic
          );
        } catch (error) {
          // Handle error when getting image URL
          throw apiError.notFound(responseMessage.IMAGE_UPLOAD_FAIELED);
        }
      }

      let updateResult = await updateUser({ _id: req.userId }, validatedBody);

      return res.json(
        new response(updateResult, responseMessage.ADMIN_UPDATED)
      );
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/resendOtp:
   *   put:
   *     tags:
   *       - USER
   *     description: resendOTP for User
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: resendOTP
   *         description: resendOTP
   *         in: body
   *         required: true
   *         schema:
   *           $ref: '#/definitions/resendOTP'
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async resendOtp(req, res, next) {
    var validationSchema = Joi.object({
      email: Joi.string().required(),
    });
    try {
      if (req.body.email) {
        req.body.email = req.body.email.toLowerCase();
      }
      var validatedBody = await validationSchema.validateAsync(req.body);
      const { email } = validatedBody;
      var userResult = await findUser({
        email: email,
        status: { $ne: status.DELETE },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      var otp = commonFunction.getOTP();
      var otpTime = new Date().getTime() + 180000;
      await commonFunction.sendEmailOtp(email, otp);
      var updateResult = await updateUser(
        { _id: userResult._id },
        { otp: otp, otpTime: otpTime }
      );
      const obj = {
        email: updateResult.email,
        otp: otp,
      };
      return res.json(new response({ obj }, responseMessage.OTP_SEND));
    } catch (error) {
      console.log(error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/verifyOTP:
   *   patch:
   *     tags:
   *       - USER
   *     summary: Verify OTP by email and otp field for verification email or mobile no.
   *     description: Verify OTP by email and otp field for verification email or mobile no.
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: verifyOTP
   *         description: verifyOTP
   *         in: body
   *         required: true
   *         schema:
   *           $ref: '#/definitions/verifyOTP'
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async verifyOTP(req, res, next) {
    var validationSchema = Joi.object({
      email: Joi.string().required(),
      otp: Joi.string().required(),
    });
    try {
      var updateResult;

      var validatedBody = await validationSchema.validateAsync(req.body);
      const { email, otp } = validatedBody;
      var userResult = await findUser({
        email: email,
        status: { $ne: status.DELETE },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      if (new Date().getTime() > userResult.otpTime) {
        throw apiError.badRequest(responseMessage.OTP_EXPIRED);
      }
      if (userResult.otp != otp) {
        throw apiError.badRequest(responseMessage.INCORRECT_OTP);
      } else {
        updateResult = await updateUser(
          { email: userResult.email },
          { otpVerified: true }
        );
      }
      var token = await commonFunction.getToken({
        _id: userResult._id,
        email: updateResult.email,
        email: updateResult.email,
        userType: updateResult.userType,
      });
      var obj = {
        _id: updateResult._id,
        userName: updateResult.userName,
        email: updateResult.email,
        otpVerification: true,
        token: token,
      };
      return res.json(new response(obj, responseMessage.OTP_VERIFY));
    } catch (error) {
      console.log(error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/forgotPassword:
   *   put:
   *     tags:
   *       - USER
   *     summary: Forgot password for send email on your email.
   *     description: Forgot password for send email on your email.
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: forgotPassword
   *         description: forgotPassword
   *         in: body
   *         required: true
   *         schema:
   *           $ref: '#/definitions/resendOTP'
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async forgotPassword(req, res, next) {
    var validationSchema = Joi.object({
      email: Joi.string().required(),
    });
    try {
      if (req.body.email) {
        req.body.email = req.body.email.toLowerCase();
      }
      const validatedBody = await validationSchema.validateAsync(req.body);
      const { email } = validatedBody;
      var userResult = await findUser({
        $and: [{ status: { $ne: status.DELETE } }, { $or: [{ email: email }] }],
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      var otp = commonFunction.getOTP();
      var otpTime = new Date().getTime() + 300000;
      if (userResult.email == email) {
        commonFunction.sendEmailOtp(email, otp);
      }
      var updateResult = await updateUser(
        { _id: userResult._id },
        { otp: otp, otpTime: otpTime }
      );
      const obj = {
        email: updateResult.email,
        otp: otp,
      };
      return res.json(new response({ obj }, responseMessage.OTP_SEND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/resetPassword:
   *   post:
   *     summary: reset password
   *     tags:
   *       - USER
   *     description: resetPassword
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: password
   *         description: password
   *         in: formData
   *         required: true
   *       - name: confirmPassword
   *         description: confirmPassword
   *         in: formData
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async resetPassword(req, res, next) {
    const validationSchema = Joi.object({
      password: Joi.string().required(),
      confirmPassword: Joi.string().required(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.body);
      const { password, confirmPassword } = validatedBody;

      var user = await findUser({
        _id: req.userId,
        status: { $ne: status.DELETE },
      });
      if (!user) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      } else if (new Date().getTime() > user.otpTime) {
        throw apiError.badRequest(responseMessage.OTP_EXPIRED);
      } else if (password !== confirmPassword) {
        throw apiError.badRequest(responseMessage.PWD_NOT_MATCH);
      } else {
        const hash = await bcrypt.hash(password, 10);
        const update = await updateUser({ _id: user._id }, { password: hash });
        return res.json(
          new response({}, responseMessage.PASSWORD_RESET_SUCCESS)
        );
      }
    } catch (error) {
      console.log("error", error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/buyPlan:
   *   post:
   *     summary: Create a new buy plan
   *     tags:
   *       - SUBSCRIPTION
   *     description: Create a new buy plan with user preferences.
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         in: header
   *         description: User token
   *         required: true
   *       - name: planId
   *         in: query
   *         description:  plan Id
   *         required: true
   *       - name: preferences
   *         description: preferences
   *         in: body
   *         required: false
   *         schema:
   *           $ref: '#/definitions/preferences'
   *     responses:
   *       '200':
   *         description: Returns success message
   *       '400':
   *         description: Bad request
   *       '500':
   *         description: Internal server error
   */
  async buyPlan(req, res, next) {
    const validationSchema = Joi.object({
      functions: Joi.object({
        createEditMedia: Joi.boolean().optional(),
        studioTools: Joi.boolean().optional(),
        trainerTools: Joi.boolean().optional(),
        distributeMedia: Joi.boolean().optional(),
        multiUserFunction: Joi.boolean().optional(),
        monthlyPlan: Joi.boolean().optional(),
        annualPlan: Joi.boolean().optional(),
      }).optional(),
      totalAmount: Joi.number().optional(),
      selfService: Joi.boolean().optional(),
      managed: Joi.boolean().optional(),
      sharedDialCode: Joi.boolean().optional(),
      dedicatedDialCode: Joi.boolean().optional(),
      paymentId: Joi.string().required(),
      getWayType: Joi.string().required(),
    });
    try {
      let userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      // const validatedBody = await validationSchema.validateAsync(req.body);
      const validatedBody = await req.body;
      validatedBody.price = {
        monthlyPlan: validatedBody.functions.monthlyPlan,
        annualPlan: validatedBody.functions.annualPlan,
      };
      validatedBody.status = status.ACTIVE;
      
      
      
      
        validatedBody.userId = userResult._id;
        validatedBody.planId = req.query.planId;
        if (validatedBody.functions.monthlyPlan) {
          validatedBody.expiryDate = new Date(
            new Date().setDate(new Date().getDate() + 30)
          );
        }
        // if (validatedBody.functions.monthlyPlan) {
        //   validatedBody.expiryDate = new Date(
        //     new Date().getTime() + 2 * 60 * 1000 // 2 minutes in milliseconds
        //   );
        // }
        if (validatedBody.functions.annualPlan) {
          validatedBody.expiryDate = new Date(
            new Date().setDate(new Date().getDate() + 365)
          );
        }
        const planData = await findbuyPlan({ userId: userResult._id });
        let newBuyPlan;
        const serviceObj = {
          email: userResult.email,
          firstName: userResult.firstName,
          lastName: userResult.lastName,
          mobileNumber: userResult.mobileNumber,
          address: userResult.address,
          ///serviceFree: userResult.serviceFree || false,
          profilePic: userResult.profilePic,
          userId: userResult._id,
        };
        if (validatedBody.functions.createEditMedia == true) {
          let findResult = await serviceProvidersFind({
            email: userResult.email,
            status: { $ne: status.DELETE },
          });
          if (!findResult || findResult.length == 0) {
            let creator = await creatorCreate(serviceObj);
            let saveRes = await serviceProvidersCreate(serviceObj);
          }
        }
        console.log(validatedBody);

        if (!planData) {
          newBuyPlan = await createbuyPlans(validatedBody);

          await addTransaction({
            userId: userResult._id,
            planId: req.query.planId,
            amount: validatedBody.totalAmount,
            transactionType: "BUY_PLAN",
            paymentStatus: "PAID",
            transactionId: validatedBody.paymentId,
          });
          const updateUserData = await updateUser(
            { _id: userResult._id },
            { $set: { planPurchase: true } }
          );
        } else {
          await addTransaction({
            userId: userResult._id,
            planId: req.query.planId,
            amount: validatedBody.totalAmount,
            transactionType: "BUY_PLAN",
            paymentStatus: "PAID",
            transactionId: validatedBody.paymentId,
          });
          validatedBody.expiryDate=planData.expiryDate;
          validatedBody.totalAmount=planData.totalAmount+validatedBody.totalAmount;
          newBuyPlan = await updatebuyPlan(
            { userId: userResult._id },
            validatedBody
          );
          const updateUserData = await updateUser(
            { _id: userResult._id },
            { $set: { planPurchase: true } }
          );
        }
        console.log("🚀 ~ buyPlan ~ newBuyPlan:", newBuyPlan);
        return res.json(new response(newBuyPlan, responseMessage.USER_BUYPLAN));
      
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getTransaction:
   *   get:
   *     summary: List of Transaction
   *     tags:
   *       - TRANSACTION
   *     description: Transaction List
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: User token
   *         in: header
   *         required: true
   *       - name: _id
   *         description:  Transaction_id
   *         in: query
   *         required: true
   *     responses:
   *       200:
   *         description: Login successfully.
   *       404:
   *         description: Incorrect login credential provided.
   *       501:
   *         description: User not found.
   */
  async getTransaction(req, res, next) {
    try {
      let userResult = await findTransaction({
        _id: req.query._id,
        status: { $ne: status.DELETE },
      });
      console.log(userResult);
      if (!userResult) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      return res.json(new response(userResult, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }
  /**
   * @swagger
   * /user/transactionList:
   *   get:
   *     summary: transactionList with  type and status
   *     tags:
   *       - TRANSACTION
   *     description: List of All Media
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: search
   *         description: search
   *         in: query
   *         required: false
   *       - name: fromDate
   *         description: fromDate
   *         in: query
   *         required: false
   *       - name: toDate
   *         description: toDate
   *         in: query
   *         required: false
   *       - name: page
   *         description: page
   *         in: query
   *         type: integer
   *         required: false
   *       - name: limit
   *         description: limit
   *         in: query
   *         type: integer
   *         required: false
   *       - name: transactionType
   *         description: transactionType
   *         in: query
   *         enum: ["BUY_PLAN","BUY_MEDIA","BUY_ADVERTISEMENT","BUY_MILESTONE"]
   *         required: false
   *       - name: status
   *         description: status
   *         in: query
   *         enum: ["PENDING","APPROVED"]
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async transactionList(req, res, next) {
    const validationSchema = Joi.object({
      search: Joi.string().optional(),
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
      fromDate: Joi.date().optional(),
      toDate: Joi.date().optional(),
      transactionType: Joi.string().optional(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      validatedBody.userId = req.userId;
      let userResult = await transactionListAll(validatedBody);
      if (!userResult) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      return res.json(new response(userResult, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/transactionListAdmin:
   *   get:
   *     summary: transactionList with  type and status using admin token
   *     tags:
   *       - TRANSACTION
   *     description: List of All Media
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: search
   *         description: search
   *         in: query
   *         required: false
   *       - name: fromDate
   *         description: fromDate
   *         in: query
   *         required: false
   *       - name: toDate
   *         description: toDate
   *         in: query
   *         required: false
   *       - name: page
   *         description: page
   *         in: query
   *         type: integer
   *         required: false
   *       - name: limit
   *         description: limit
   *         in: query
   *         type: integer
   *         required: false
   *       - name: userType
   *         description: userType
   *         in: query
   *         enum: ["INDIVIDUAL","ORGANIZATION"]
   *         required: false
   *       - name: status
   *         description: status
   *         in: query
   *         enum: ["PENDING","APPROVED"]
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async transactionListAdmin(req, res, next) {
    const validationSchema = Joi.object({
      userType: Joi.string().optional(),
      search: Joi.string().optional(),
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
      fromDate: Joi.date().optional(),
      toDate: Joi.date().optional(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      var user = await findUser({
        _id: req.userId,
        userType: userType.ADMIN,
        status: { $ne: status.DELETE },
      });
      if (!user) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      let transaction = await transactionListAll(validatedBody);
      if (!transaction) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      return res.json(new response(transaction, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/uploadImage:
   *   post:
   *     summary: uploadImage
   *     tags:
   *       - USER
   *     description: uploadImage
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: image
   *         description: uploadImage
   *         in: query
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async uploadImage(req, res, next) {
    var validationSchema = Joi.object({
      image: Joi.string().optional(),
    });
    try {
      var validatedBody = await validationSchema.validateAsync(req.query);
      const { image } = validatedBody;
      if (validatedBody.image) {
        validatedBody.image = await commonFunction.getSecureUrl(
          validatedBody.image
        );
        console.log(
          "🚀 ~ userController ~ uploadImage ~ validatedBody.image:",
          validatedBody.image
        );
      }
      return res.json(
        new response(validatedBody.image, responseMessage.IMAGE_UPLOAD)
      );
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/uploadFiles:
   *   post:
   *     tags:
   *       - USER
   *     description: uploadFiles
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: image
   *         description: image
   *         in: formData
   *         type: file
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async uploadFiles(req, res, next) {
    try {
      var result = await commonFunction.getImageUrlforPDF_docx(req.files);
      await commonFunction.removeFile(req.files[0].path);
      return res.json(new response(result, responseMessage.FILE_UPLOAD));
    } catch (error) {
      console.log("error", error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/updateSubscriptionData:
   *   get:
   *     tags:
   *       - USER
   *     description: uploadFiles
   *     produces:
   *       - application/json
   *     parameters:
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async updateSubscriptionData(req, res, next) {
    try {
      // var result = await updateSubscription();
      return res.json(
        new response({ dhsfds: "dsfdsfk" }, responseMessage.DATA_FOUND)
      );
    } catch (error) {
      console.log("error", error);
      return next(error);
    }
  }

  //create a logout API

  /**
   * @swagger
   * /user/logout:
   *   post:
   *     tags:
   *       - USER
   *     description: logout
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */

  async logout(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const updateResult = await updateUser(
        { _id: req.userId },
        { deviceToken: "", deviceType: "", webToken: "" }
      );
      return res.json(new response({}, responseMessage.LOGOUT));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Add a member to the organization
   * @swagger
   * /user/addMember:
   *   post:
   *     tags:
   *       - USER
   *     description: Add a member to the organization
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: User token
   *         in: header
   *         required: true
   *       - name: addMember
   *         description: Array of member details
   *         in: body
   *         required: true
   *         schema:
   *           type: array
   *           $ref: '#/definitions/addMember'
   *     responses:
   *       200:
   *         description: Success message
   *       404:
   *         description: User not found or Data not found
   *       501:
   *         description: Something went wrong!
   */
  async addMember(req, res, next) {
    const validationSchema = Joi.object({
      addMember: Joi.array()
        .items(
          Joi.object({
            email: Joi.string().email().required(),
            fullName: Joi.string().required(),
            mobileNumber: Joi.string().required(),
            skills: Joi.string().optional(),
            countryCode: Joi.string().optional(), // If applicable
            permissions: Joi.object({
              createEditMedia: Joi.boolean().optional().default(false),
              studioTools: Joi.boolean().optional().default(false),
              trainerTools: Joi.boolean().optional().default(false),
              distributeMedia: Joi.boolean().optional().default(false),
              multiUserFunction: Joi.boolean().optional().default(false),
            }).optional(),
            ispublic: Joi.boolean().required(),

          })
        )
        .required(),
    });

    try {
      // Validate request body
      const validatedBody = await validationSchema.validateAsync(req.body);
      console.log(JSON.stringify(validatedBody, null, 2));

      // Check if the user creating the member exists
      const parentUser = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });
      if (!parentUser) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      const createdMembers = [];

      for (const member of validatedBody.addMember) {
        // Generate password
        const generatedPassword = `Peter@${await generatePassword()}`;

        // Create new affiliated user
        const newMember = await createUser({
          email: member.email,
          userName: member.fullName,
          mobileNumber: member.mobileNumber,
          skills: member.skills,
          countryCode: member.countryCode,
          permissions: member.permissions,
          password: bcrypt.hashSync(generatedPassword, 10),
          userType: "MEMBER",
          parent: req.userId,
          isAccountCreated: true,
          status: status.ACTIVE,
          ispublic: member.ispublic,

        });

        // Send email notification to the new member
        await commonFunction.sendEmailMemberLogin(
          member.email,
          generatedPassword
        );

        createdMembers.push(newMember);
      }

      return res.json(
        new response(createdMembers, responseMessage.USER_CREATED)
      );
    } catch (error) {
      return next(error);
    }
  }

  async getAffiliatedMembers(req, res, next) {
    const { query } = req; // Extract query parameters from request object
    try {
      const parentUser = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });
      if (!parentUser) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const affiliatedUsers = await getAffiliatedMembers(req.userId,query);

      if (!affiliatedUsers.length) {
        return res.json(new response([], "No affiliated members found."));
      }

      return res.json(
        new response(
          affiliatedUsers,
          "Affiliated members retrieved successfully."
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  async getAffiliatedMember(req, res, next) {
    try {
      const { affiliateId } = req.query; // Extract affiliateId from query params

      if (!mongoose.Types.ObjectId.isValid(affiliateId)) {
        return res.status(400).json({ message: "Invalid affiliateId format." });
      }

      const parentUser = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });
      if (!parentUser) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      const affiliatedUsers = await getAffiliatedMember(
        mongoose.Types.ObjectId(affiliateId)
      );

      if (!affiliatedUsers.length) {
        return res.json(new response([], "No affiliated members found."));
      }

      return res.json(
        new response(
          affiliatedUsers,
          "Affiliated members retrieved successfully."
        )
      );
    } catch (error) {
      return next(error);
    }
  }

  //update the pemission of the member
  /**
   * @swagger
   * /user/updateMember:
   *   put:
   *     tags:
   *       - USER
   *     description: updateMember
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: updateMember
   *         description: updateMember
   *         required: false
   *         in: body
   *         schema:
   *           $ref: '#/definitions/updateMember'
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async updateMember(req, res, next) {
    const validationSchema = Joi.object({
      _id: Joi.string().required(),
      fullName: Joi.string().optional(),
      mobileNumber: Joi.string().optional(),
      email: Joi.string().required(),
      permissions: Joi.object({
        createEditMedia: Joi.boolean().optional().default(false),
        studioTool: Joi.boolean().optional().default(false),
        trainerTool: Joi.boolean().optional().default(false),
        distributeMedia: Joi.boolean().optional().default(false),
        multiUserFunction: Joi.boolean().optional().default(false),
      }).optional(),
      ispublic: Joi.boolean().required(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.body);
      const userResult = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const user = {
        userName: validatedBody.fullName,
        mobileNumber: validatedBody.mobileNumber,
        email: validatedBody.email,
        permissions: validatedBody.permissions,
        ispublic: validatedBody.ispublic,
      };

      const updateResult = await updateUser({ _id: validatedBody._id }, user);
      return res.json(new response(updateResult, responseMessage.USER_UPDATED));
    } catch (error) {
      return next(error);
    }
  }

  async blockUnblockAffiliate(req, res, next) {
    const validationSchema = Joi.object({
      _id: Joi.string().required(),
      status: Joi.string().required(),
    });

    try {
      const validatedBody = await validationSchema.validateAsync(req.body);

      // Find user
      const userResult = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      // Toggle status
      const newStatus =
        validatedBody.status === status.ACTIVE ? status.BLOCK : status.ACTIVE;

      const updateResult = await updateUser(
        { _id: validatedBody._id },
        { status: newStatus }
      );

      return res.json(new response(updateResult, responseMessage.USER_UPDATED));
    } catch (error) {
      return next(error);
    }
  }

  async deleteAffiliate(req, res, next) {
    const validationSchema = Joi.object({
      _id: Joi.string().required(),
    });

    try {
      const validatedBody = await validationSchema.validateAsync(req.body);

      // Find user
      const userResult = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });

      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      // Toggle status
      const newStatus = status.DELETE;
      const updateResult = await updateUser(
        { _id: validatedBody._id },
        { status: newStatus }
      );

      return res.json(new response(updateResult, responseMessage.USER_UPDATED));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/listMember:
   *   get:
   *     tags:
   *       - USER
   *     description: updateMember
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: search
   *         description: search
   *         in: query
   *         required: false
   *       - name: fromDate
   *         description: fromDate
   *         in: query
   *         required: false
   *       - name: toDate
   *         description: toDate
   *         in: query
   *         required: false
   *       - name: page
   *         description: page
   *         in: query
   *         type: integer
   *         required: false
   *       - name: limit
   *         description: limit
   *         in: query
   *         type: integer
   *         required: false
   *       - name: type
   *         description: type
   *         in: query
   *         enum: ["Free","Paid"]
   *         required: false
   *       - name: status
   *         description: status
   *         in: query
   *         enum: ["PENDING","APPROVED"]
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async listMember(req, res, next) {
    var validationSchema = Joi.object({
      search: Joi.string().optional(),
      type: Joi.string().optional(),
      status: Joi.string().optional(),
      fromDate: Joi.string().optional(),
      toDate: Joi.string().optional(),
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      const userResult = await findUser({
        _id: req.userId,
        userType: userType.ORGANIZATION,
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      validatedBody.userId = req.userId;
      let memberResult = await paginateMemberSearch(validatedBody);
      console.log(
        "🚀 ~ userController ~ listMember ~ memberResult:",
        memberResult
      );
      // if (!memberResult.addmember) {
      //     throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      // }

      return res.json(new response(memberResult, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getCountryStateCity:
   *   get:
   *     tags:
   *       - USER
   *     description: getCountryStateCity
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: list
   *         description: countryList, stateList, cityList
   *         in: query
   *         required: false
   *         schema:
   *           type: string
   *           enum: [countryList, stateList, cityList]
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async getCountryStateCity(req, res, next) {
    try {
      const listParam = req.query.list;
      let dataList;
      let message;

      switch (listParam) {
        case "countryList":
          dataList = country;
          message = responseMessage.DATA_FOUND;
          break;
        case "stateList":
          dataList = state;
          message = responseMessage.DATA_FOUND;
          break;
        case "cityList":
          dataList = city;
          message = responseMessage.DATA_FOUND;
          break;
        default:
          return res
            .status(404)
            .json({ message: responseMessage.DATA_NOT_FOUND });
      }
      return res.status(200).json({ dataList: dataList, message: message });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/viewMemberProfile:
   *   get:
   *     summary: viewMemberProfile
   *     tags:
   *       - USER
   *     description: viewMemberProfile
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: _id
   *         description: _id
   *         in: query
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message.
   */
  async viewMemberProfile(req, res, next) {
    var validationSchema = Joi.object({
      _id: Joi.string().required(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      const userInfo = await findUser({
        "associatedMemberDetails._id": validatedBody._id,
        status: { $ne: status.DELETE },
      });
      console.log(
        "🚀 ~ userController ~ viewMemberProfile ~ userInfo:",
        userInfo
      );
      if (!userInfo) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }

      // Find the object with the specified _id
      const filteredInfo = userInfo.associatedMemberDetails.find(
        (obj) => obj._id == validatedBody._id
      );

      if (!filteredInfo) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }

      return res.json(new response(filteredInfo, responseMessage.DATA_FOUND));
    } catch (error) {
      console.log(error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getCountry:
   *   get:
   *     tags:
   *       - Country
   *     description: Get All Country .
   *     produces:
   *       - application/json
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async getCountry(req, res, next) {
    try {
      const countries = Country.getAllCountries().map((country) => {
        return { countryName: country.name, countryId: country.isoCode };
      });

      return res.json(new response(countries, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/states/{country}:
   *   get:
   *     tags:
   *       - Country
   *     description: Get All Country .
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: country
   *         description: country
   *         in: path
   *         type: string
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async getStates(req, res, next) {
    try {
      const { country } = req.params;
      const countryObj = Country.getCountryByCode(country);
      if (!countryObj) {
        return res.status(404).json({
          error: "Country not found",
        });
      }
      const states = State.getStatesOfCountry(countryObj.isoCode).map(
        (state) => ({
          country: countryObj.name,
          state: state.name,
          stateCode: state.isoCode,
        })
      );
      return res.json(new response(states, responseMessage.DATA_FOUND));
      //   return res.json({
      //     data: states,
      //     message: `States of ${countryObj.name}`,
      //   });
    } catch (error) {
      return next(error);
    }
  }
  /**
   * @swagger
   * /user/getCities/{country}/{state}:
   *   get:
   *     tags:
   *       - Country
   *     description: Get All Country .
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: country
   *         description: country
   *         in: path
   *         type: string
   *         required: true
   *       - name: state
   *         description: state
   *         in: path
   *         type: string
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async getCities(req, res, next) {
    try {
      const { country, state } = req.params;
      const countryObj = Country.getCountryByCode(country);
      if (!countryObj) {
        return res.status(404).json({
          error: "Country not found",
        });
      }
      const states = State.getStatesOfCountry(countryObj.isoCode).map(
        (state) => ({
          country: countryObj.name,
          state: state.name,
        })
      );
      const cities = City.getCitiesOfCountry(countryObj.isoCode);
      let filteredCities = cities;
      if (state) {
        filteredCities = cities.filter((city) => city.stateCode === state);
      }
      return res.json(new response(filteredCities, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/getCommisionAmount:
   *   get:
   *     tags:
   *       - USER
   *     description: getCommisionAmount
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async getCommisionAmount(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const referData = await countInvite({ referralId: req.userId });
      if (!referData) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      const obj = {
        totalCommisionAmount: userResult.commissionAmount,
        totalRefer: referData,
      };
      return res.json(new response(obj, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  // create api list all affilate
  /**
   * @swagger
   * /user/listAffilate:
   *   get:
   *     tags:
   *       - USER
   *     description: listAffilate
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async listAffilate(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const referData = await inviteList({ referralId: req.userId });
      if (!referData) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      return res.json(new response(referData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }
  /**
   * @swagger
   * /user/adminListAffilate:
   *   get:
   *     tags:
   *       - USER
   *     description: adminListAffilate
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: search
   *         description: search
   *         in: query
   *         required: false
   *       - name: fromDate
   *         description: fromDate
   *         in: query
   *         required: false
   *       - name: toDate
   *         description: toDate
   *         in: query
   *         required: false
   *       - name: page
   *         description: page
   *         in: query
   *         type: integer
   *         required: false
   *       - name: limit
   *         description: limit
   *         in: query
   *         type: integer
   *         required: false
   *       - name: status
   *         description: status
   *         in: query
   *         enum: ["PENDING","APPROVED"]
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async adminListAffilate(req, res, next) {
    var validationSchema = Joi.object({
      search: Joi.string().optional(),
      status: Joi.string().optional(),
      fromDate: Joi.string().optional(),
      toDate: Joi.string().optional(),
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      const userResult = await findUser({
        _id: req.userId,
        userType: userType.ADMIN,
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const referData = await inviteListAdminWithPagination(validatedBody);
      console.log(referData, "referData");
      if (!referData) {
        throw apiError.notFound(responseMessage.DATA_NOT_FOUND);
      }
      return res.json(new response(referData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/deleteAffilate:
   *   delete:
   *     summary: Block Affilate
   *     tags:
   *       - USER
   *     description: Delete Affilate
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: admin token
   *         in: header
   *         required: true
   *       - name: _id
   *         description: Affilate id
   *         in: query
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */
  async deleteAffilate(req, res, next) {
    var validationSchema = Joi.object({
      _id: Joi.string().required(),
    });
    try {
      const validatedBody = await validationSchema.validateAsync(req.query);

      let adminResult = await findUser({
        _id: req.userId,
        userType: { $in: [userType.ADMIN, userType.ORGANIZATION] },
      });
      if (!adminResult)
        throw apiError.unauthorized(responseMessage.UNAUTHORIZED);

      let finddemo = await findInvite({ _id: validatedBody._id });
      if (!finddemo) throw apiError.notFound(responseMessage.DATA_NOT_FOUND);

      await deleteInvite({ _id: finddemo._id });
      return res.json(new response({}, responseMessage.DELETED_SUCCESSFULLY));
    } catch (error) {
      console.log(error, 234);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/creatorsList:
   *   get:
   *     tags:
   *       - USER
   *     description: List of creators
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: skills
   *         description: skills
   *         in: query
   *         required: false
   *       - name: serviceType
   *         description: serviceType
   *         in: query
   *         required: false
   *       - name: levelOfExperience
   *         description: levelOfExperience
   *         in: query
   *         required: false
   *       - name: feeRate
   *         description: feeRate
   *         in: query
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async creatorsList(req, res, next) {
    var validationSchema = Joi.object({
      skills: Joi.string().optional(),
      serviceType: Joi.string().optional(),
      levelOfExperience: Joi.string().optional(),
      feeRate: Joi.string().optional(),
      userType: Joi.string().optional(),
    });

    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      const { skills, serviceType, levelOfExperience, feeRate,userType } = validatedBody;

      let filteredData = await findCreatorsPlan();
      // console.log("Testing**********", filteredData[0].userId);

      if (skills) {
        filteredData = filteredData.filter(
          (item) =>
            item.userId.skills &&
            item.userId.skills.toLowerCase().includes(skills.toLowerCase())
        );
      }

      if (userType) {
        filteredData = filteredData.filter(
          (item) =>
            item.userId.userType &&
            item.userId.userType.toLowerCase().includes(userType.toLowerCase())
        );
      }




      
      if (serviceType) {
        filteredData = filteredData.filter(
          (item) =>
            item.userId.serviceType &&
            item.userId.serviceType
              .toLowerCase()
              .includes(serviceType.toLowerCase())
        );
      }
      if (levelOfExperience) {
        filteredData = filteredData.filter(
          (item) =>
            item.userId.levelOfExperience &&
            item.userId.levelOfExperience
              .toLowerCase()
              .includes(levelOfExperience.toLowerCase())
        );
      }
      if (feeRate) {
        filteredData = filteredData.filter(
          (item) =>
            item.userId.feeRate &&
            item.userId.feeRate.toLowerCase().includes(feeRate.toLowerCase())
        );
      }

      return res.json(new response(filteredData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  // add to watch later
  /**
   * @swagger
   * /user/addToWatchLater:
   *   post:
   *     tags:
   *       - USER
   *     description: add to watch later
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: mediaId
   *         description: mediaId
   *         in: formData
   *         required: true
   *     responses:
   *       200:
   *         description: add to watch later successfully.
   */
  async addToWatchLater(req, res, next) {
    const validationSchema = Joi.object({
      mediaId: Joi.string().required(),
    });

    try {
      const validatedBody = await validationSchema.validateAsync(req.body);
      const userResult = await findUser({
        _id: req.userId,
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      // Finding media
      let mediaData = await findMedia({
        _id: validatedBody.mediaId,
        status: { $ne: status.DELETE },
      });
      if (!mediaData) {
        throw apiError.conflict(responseMessage.MEDIA_NOT_FOUND);
      }

      //Finding watch later
      let watchLater = await findWatchLater(userResult._id);
      if (!watchLater) {
        watchLater = await createWatchLater({
          userId: userResult._id,
          items: [{ mediaId: validatedBody.mediaId }],
        });
      } else {
        const existingIndex = watchLater.items.findIndex(
          (item) => item.mediaId == validatedBody.mediaId
        );

        if (existingIndex !== -1) {
          watchLater.items.splice(existingIndex, 1);
          await watchLater.save();
          return res.json(
            new response(watchLater, responseMessage.REMOVED_FROM_WATCH_LATER)
          );
        }

        // If the mediaId doesn't exist, add it to the watch later items
        watchLater.items.push({ mediaId: validatedBody.mediaId });
        await watchLater.save();
      }

      return res.json(
        new response(watchLater, responseMessage.ADDED_TO_WATCH_LATER)
      );
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/watchLaterList:
   *   get:
   *     summary: watchLaterList
   *     tags:
   *       - USER
   *     description: Watch later list
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *       - name: page
   *         description: page
   *         in: query
   *         type: integer
   *         required: false
   *       - name: limit
   *         description: limit
   *         in: query
   *         type: integer
   *         required: false
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async watchLaterList(req, res, next) {
    var validationSchema = Joi.object({
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
    });

    try {
      const validatedBody = await validationSchema.validateAsync(req.query);
      let userResult = await findUser({
        _id: req.userId,
        userType: {
          $in: [userType.USER, userType.INDIVIDUAL, userType.ORGANIZATION],
        },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.UNAUTHORIZED);
      }

      //Finding watch later
      const watchLater = await findWatchLater(userResult._id);
      if (!watchLater) {
        return res.json(new response({}, responseMessage.EMPTY_WATCH_LATER));
      }

      validatedBody.userId = userResult._id;
      let dataResults = await paginateWatchLater(validatedBody);
      if (dataResults.docs.length == 0) {
        return res.json(
          new response(dataResults, responseMessage.EMPTY_WATCH_LATER)
        );
      }
      return res.json(new response(dataResults, responseMessage.DATA_FOUND));
    } catch (error) {
      console.log("====error==>>", error);
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/listAllDocuments:
   *   get:
   *     tags:
   *       - USER
   *     description: updateMember
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   *       404:
   *         description: User not found || Data not found.
   *       501:
   *         description: Something went wrong!
   */

  async listAllDocuments(req, res, next) {
    try {
      const userResult = await findUser({
        _id: req.userId,
        userType: {
          $in: [userType.USER, userType.INDIVIDUAL, userType.ORGANIZATION],
        },
      });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }

      const documents = [];

      // Iterate over each document type and extract the name and URL
      if (userResult.nationalID) {
        userResult.nationalID.forEach((doc) => {
          documents.push({
            name: "National ID",
            url: doc.nationalIdURL,
          });
        });
      }

      if (userResult.taxPin) {
        userResult.taxPin.forEach((doc) => {
          documents.push({
            name: "Tax PIN",
            url: doc.taxPinURL,
          });
        });
      }

      if (userResult.goodConductCart) {
        userResult.goodConductCart.forEach((doc) => {
          documents.push({
            name: "Good Conduct Cart",
            url: doc.goodConductCartURL,
          });
        });
      }

      if (userResult.recommendation) {
        userResult.recommendation.forEach((doc) => {
          documents.push({
            name: "recommendationLetter",
            url: doc.recommendationLetterUrl,
          });
        });
      }

      if (userResult.organizationLogo) {
        documents.push({
          name: "organizationLogo",
          url: userResult.organizationLogo,
        });
      }
      return res.json(new response(documents, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  // Graph APIs for Dashboard
  /**
   * @swagger
   * /user/individualVsOrganizationWorkGraph:
   *   get:
   *     tags:
   *       - USER GRAPH
   *     summary: individualVsOrganizationWorkGraph
   *     description: individualVsOrganizationWorkGraph
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: user token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async individualVsOrganizationWorkGraph(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const graphData = await individualVsOrganizationWorkGraph(req.userId);
      return res.json(new response(graphData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/mediaAnalysisGraph:
   *   get:
   *     tags:
   *       - USER GRAPH
   *     summary: mediaAnalysisGraph
   *     description: mediaAnalysisGraph
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: user token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async mediaAnalysisGraph(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const graphData = await mediaAnalysisGraph(req.userId);
      return res.json(new response(graphData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }

  /**
   * @swagger
   * /user/mediaDownloadsGraph:
   *   get:
   *     tags:
   *       - USER GRAPH
   *     summary: mediaDownloadsGraph
   *     description: mediaDownloadsGraph
   *     produces:
   *       - application/json
   *     parameters:
   *       - name: token
   *         description: user token
   *         in: header
   *         required: true
   *     responses:
   *       200:
   *         description: Returns success message
   */
  async mediaDownloadsGraph(req, res, next) {
    try {
      const userResult = await findUser({ _id: req.userId });
      if (!userResult) {
        throw apiError.notFound(responseMessage.USER_NOT_FOUND);
      }
      const graphData = await mediaDownloadsGraph(req.userId);
      return res.json(new response(graphData, responseMessage.DATA_FOUND));
    } catch (error) {
      return next(error);
    }
  }
}

export default new userController();
