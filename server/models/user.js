
import Mongoose, { Schema, Types } from "mongoose";
import mongoosePaginate from "mongoose-paginate";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate";
import userType from "../enums/userType";
// import status from "../enums/status";
import bcrypt from "bcryptjs";

var userModel = new Schema(
  {
    parent:{
      type: Types.ObjectId,
      ref: "User",
    },
    email: {
      type: String,
      default: "",
    },
    userName: {
      type: String,
      default: "",
    },
    firstName: {
      type: String,
      default: "",
    },
    lastName: {
      type: String,
      default: "",
    },
    mobileNumber: {
      type: String,
      default: "",
    },
    password: {
      type: String,
      default: "",
    },
    userType: {
      type: String,
      default: userType.INDIVIDUAL,
    },
    profilePic: {
      type: String,
      default: "",
    },
    dateOfBirth: {
      type: String,
      default: "",
    },
    city: {
      type: String,
      default: "",
    },
    state: {
      type: String,
      default: "",
    },
    country: {
      type: String,
      default: "",
    },
    countryCode:{
      type: Number,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    portfolio: {
      type: String,
      default: "",
    },

    isProvider: {
      type: Boolean,
      default: false,
    },
    nationalID: [
      {
        nationalIdName: {
          type: String,
        },
        nationalIdURL: {
          type: String,
        },
      },
    ],
    taxPin: [
      {
        taxPinNo: {
          type: String,
        },
        taxPinURL: {
          type: String,
        },
      },
    ],
    goodConductCart: [
      {
        goodConductCartNo: {
          type: String,
        },
        goodConductCartURL: {
          type: String,
        },
      },
    ],
    recommendation: [
      {
        recommendationLetter: {
          type: String,
        },
        recommendationLetterUrl: {
          type: String,
        },
      },
    ],
    educationExpertise: {
      type: String,
    },
    educationLevel: {
      type: String,
      default: "",
    },
    professionalTraining: [
      {
        courseName: {
          type: String,
        },
        courseUrl: {
          type: String,
        },
      },
    ],
    experience: [
      {
        experienceDescribtion: {
          type: String,
        },
        experienceUrl: {
          type: String,
        },
      },
    ],
    skills: {
      type: String,
      default: "",
    },
    higherEducationalInstitution: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      default: "",
    },
    organizationName: {
      type: String,
      default: "",
    },
    organizationLogo: {
      type: String,
    },
    officialEmailId: {
      type: String,
    },
    officialPhoneNo: {
      type: String,
    },
    physicalAddress: {
      type: String,
    },
    postalCode: {
      type: String,
    },
    descriptionOrganization: {
      type: String,
    },
    descriptionOrganizationMedia: {
      type: String,
    },
    
    advertiseStatus: {
      type: String,
    },
    serviceType: {
      type: String,
    },
    subscribePlan: {
      type: Schema.Types.ObjectId,
      ref: "plans",
    },
    status: {
      type: String,
      // default: status.ACTIVE,
    },
    otp: {
      type: String,
    },
    otpTime: {
      type: String,
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    voaFululizo: {
      type: Boolean,
      default: false,
    },
    webToken: {
      type: String,
    },
    deviceToken: {
      type: String,
    },
    totalReferred: {
      type: Number,
    },
    deviceType: {
      type: String,
      default: "",
    },
    invitationCode: {
      type: String,
    },
    referralCode: {
      type: String,
    },
    commissionAmount: {
      type: Number,
      default: 0,
    },
    reasonForCommenting: {
      type: String,
    },
    levelOfExperience: {
      type: String,
    },
    accountHolderName: {
      type: String,
    },
    wallet: {
      type: Number,
      default: 0,
    },
    commission: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    bankName: {
      type: String,
    },
    accountNumber: {
      type: String,
    },
    accountType: {
      type: String,
    },
    accountIFSC: {
      type: String,
    },
    subAdminPermission: [
      {
        userManagement: { type: Boolean, default: false },
        jobManagement: { type: Boolean, default: false },
        advertisementManagement: { type: Boolean, default: false },
        projectManagement: { type: Boolean, default: false },
        transactionManagement: { type: Boolean, default: false },
        queryManagement: { type: Boolean, default: false },
        affiliateManagement:{ type: Boolean, default: false },
        staticManagement: { type: Boolean, default: false },
        mediaManagement: { type: Boolean, default: false },
        advertisementManagement: { type: Boolean, default: false },
        contractManagement: { type: Boolean, default: false },
        disputeManagement: { type: Boolean, default: false },
        ussdManagement: { type: Boolean, default: false },
        commissionManagement: { type: Boolean, default: false },
        walletManagement: { type: Boolean, default: false },
        referralManagement: { type: Boolean, default: false },
        myAccount: { type: Boolean, default: false },
        chat: { type: Boolean, default: false },
        notification: { type: Boolean, default: false },
      },
    ],
    permissions: {
      createEditMedia: { type: Boolean, default: false },
      studioTools: { type: Boolean, default: false },
      trainerTools: { type: Boolean, default: false },
      distributeMedia: { type: Boolean, default: false },
      multiUserFunction: { type: Boolean, default: false },
    },
    planPurchase: { type: Boolean, default: false },
    isAccountCreated: { type: Boolean, default: false },
    ispublic: { type: Boolean, default: false },

    lastlogin: {
      type: Date,
    },
  },
  { timestamps: true }
);
userModel.index({ location: "2dsphere" });
userModel.plugin(mongooseAggregatePaginate);
userModel.plugin(mongoosePaginate);
module.exports = Mongoose.model("user", userModel);

Mongoose.model("user", userModel).find(
  { userType: userType.ADMIN },
  async (err, result) => {
    if (err) {
      console.log("DEFAULT ADMIN ERROR", err);
    } else if (result.length != 0) {
      console.log("Default Admin.");
    } else {
      let obj = {
        userType: userType.ADMIN,
        firstName: "Mobiloitte",
        lastName: "Admin",
        userName: "nandkishor123",
        countryCode: "+91",
        city: "Nanded",
        state: "Maharashtra",
        country: "India",
        mobileNumber: "9588400366",
        email: "nandkishor.desai@indicchain.com",
        dateOfBirth: "09/10/1998",
        password: bcrypt.hashSync("Mobiloitte@1"),
        address: "Anand Nagar, Nanded",
        otpVerified: true,
        profilePic:
          "https://res.cloudinary.com/mobiloitte-pvt-ltd/raw/upload/v1649412817/iotgbjsvvckyhtupyyrm.png",
        isAccountCreated: true,
        permissions: {
          createEditMedia: { type: Boolean, default: true },
          studioTool: { type: Boolean, default: true },
          trainerTool: { type: Boolean, default: true },
          distributeMedia: { type: Boolean, default: true },
          multiUserFunction: { type: Boolean, default: true },
        },
      };
      Mongoose.model("user", userModel).create(obj, async (err1, result1) => {
        if (err1) {
          console.log("DEFAULT ADMIN  creation ERROR", err1);
        } else {
          console.log("DEFAULT ADMIN Created", result1);
        }
      });
    }
  }
);
