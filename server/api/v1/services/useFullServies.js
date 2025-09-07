import userModel from "../../../models/user";
import skillModel from "../../../models/skills";
import jobModel from "../../../models/job";
import mediaModel from "../../../models/media";
import mediaDownloadModel from "../../../models/mediaDownload";
import levelOfExperienceModel from "../../../models/levelOfExperience";
import watchLater from "../../../models/watchLater";
// import status from "../../../enums/status";
import userType from "../../../enums/userType";
import mongoose, { Schema, Types } from "mongoose";
const { ObjectId } = mongoose.Types;

const userServices = {
  userCheck: async (userId) => {
    let query = {
      $and: [
        { status: { $ne: status.DELETE } },
        { $or: [{ email: userId }, { mobileNumber: userId }] },
      ],
    };
    return await userModel.findOne(query);
  },

  deleteUser: async (query) => {
    return await userModel.deleteOne(query);
  },
  generatePassword: async () => {
    const numbers = [];
    while (numbers.length < 3) {
      const randomNum = Math.floor(Math.random() * 10);
      if (!numbers.includes(randomNum)) {
        numbers.push(randomNum);
      }
    }
    return numbers.join("");
  },
  findAllUsers: async (query) => {
    return await userModel.find(query);
  },
  getPortfolio: async(query) => {
    return await userModel.findOne(query, 'portFolio');
  },
  checkUserExists: async (mobileNumber, email) => {
    let query = {
      $and: [
        { status: { $ne: status.DELETE } },
        { $or: [{ email: email }, { mobileNumber: mobileNumber }] },
      ],
    };
    return await userModel.findOne(query);
  },
  emailMobileExist: async (email, mobileNumber) => {
    let query = {
      $and: [
        {
          status: { $ne: status.DELETE },
          userType: { $in: [userType.ADMIN, userType.SUBADMIN] },
        },
        { $or: [{ email: email }, { mobileNumber: mobileNumber }] },
      ],
    };
    return await userModel.findOne(query);
  },

  emailMobileExist: async (mobileNumber, email, id) => {
    let query = {
      $and: [
        { status: { $ne: status.DELETE } },
        { _id: { $ne: id } },
        { $or: [{ email: email }, { mobileNumber: mobileNumber }] },
      ],
    };
    return await userModel.findOne(query);
  },

  checkSocialLogin: async (socialId, socialType) => {
    return await userModel.findOne({
      socialId: socialId,
      socialType: socialType,
    });
  },

  createUser: async (insertObj) => {
    return await userModel.create(insertObj);
  },
  createSkill: async (insertObj) => {
    return await skillModel.create(insertObj);
  },
  updateSkill: async (query, updateObj) => {
    return await skillModel.findOneAndUpdate(query, updateObj, { new: true });;
  },
  findSkill: async (query) => {
    return await skillModel.findOne(query);;
  },
  createLevelOfExperience: async (insertObj) => {
    return await levelOfExperienceModel.create(insertObj);
  },
  skillsPaginateSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE } };
    const { search, page, limit ,fromDate,toDate} = validatedBody;
    if (search) {
      query.$or = [{ skill: { $regex: search, $options: "i" } }];
    }

    if (fromDate && toDate) {
      query.createdAt = { $gte: new Date(fromDate).setHours(0, 0, 0, 0), $lte: new Date(toDate).setHours(23, 59, 59, 999) };
    } else if (fromDate) {
      query.createdAt = { $gte: new Date(fromDate).setHours(0, 0, 0, 0) };
    } else if (toDate) {
      query.createdAt = { $lte: new Date(toDate).setHours(23, 59, 59, 999) };
    }

    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await skillModel.paginate(query, options);
  },
  deleteSkillById: async (id) => {
    return await skillModel.findOneAndDelete({ _id: id })
  },

  levelOfExperiencePaginateSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE } };
    const { search, page, limit } = validatedBody;
    if (search) {
      query.$or = [{ levelOfExperience: { $regex: search, $options: "i" } }];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await levelOfExperienceModel.paginate(query, options);
  },
  createPlans: async (insertObj) => {
    return await planModel.create(insertObj);
  },
  findUser: async (query) => {
    return await userModel.findOne(query).populate("subscribePlan");
  },
  findWatchLater: async (userId) => {
    return await watchLater.findOne({ userId });
  },

  createWatchLater: async (insertObj) => {
    return await watchLater.create(insertObj);
  },

  paginateWatchLater: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE } };
    const { page, limit, userId } = validatedBody;

    if (userId) {
      query.userId = userId;
    }
    const options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      populate: { path: "items.mediaId" },
      sort: { createdAt: -1 },
    };

    // Paginate the cart items
    return await watchLater.paginate(query, options);
  },
  findUser1: async (query) => {
    return await userModel.findOne(query);
  },
  findCount: async (query) => {
    return await userModel.count(query);
  },

  updateUser: async (query, updateObj) => {
    return await userModel.findOneAndUpdate(query, updateObj, { new: true });
  },

  updateUserById: async (query, updateObj) => {
    return await userModel.findByIdAndUpdate(query, updateObj, { new: true });
  },

  insertManyUser: async (obj) => {
    return await userModel.insertMany(obj);
  },
  createAddress: async (validatedBody) => {
    return await userModel(validatedBody).save();
  },
  editEmailMobileExist: async (email, mobileNumber, userId) => {
    let query = {
      $and: [
        { status: { $ne: status.DELETE } },
        { _id: { $ne: userId } },
        { $or: [{ email: email }, { mobileNumber: mobileNumber }] },
      ],
    };
    return await userModel.findOne(query);
  },

  paginateSearch: async (validatedBody) => {
    let query = {
      status: { $ne: status.DELETE },
      //userType: { $in: [userType.INDIVIDUAL, userType.ORGANIZATION, userType.MEDIACONSUMER] },
    };
    const { search, fromDate, toDate, page, limit, status1, userType } = validatedBody;
    if (search) {
      query.$or = [
        { userName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (status1) {
      query.status = status1;
    }
    if (userType) {
      query.userType = userType;
    } else {
      query.userType = { $nin: ["SUBADMIN", "ADMIN"] };
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await userModel.paginate(query, options);
  },

  paginateMemberSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE } };
    const { search, fromDate, toDate, page, limit, userId } = validatedBody;

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (userId) {
      query._id = userId;
    }

    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0), $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }

    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };

    // Projection to only include 'addmember' field
    let projection = { addmember: 1 };

    console.log("🚀 ~ paginateMemberSearch: ~ query:", query);
    const result = await userModel.paginate(query, options, projection);

    const addMembers = result.docs
      .map((doc) => doc.addmember)
      .flat(); // Extracting and flattening 'addmember' arrays from each document

    return {
      addMembers,
      total: result.total,
      limit: result.limit,
      page: result.page,
      pages: result.pages,
    };
  },

  subAdminPaginateSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE }, userType: userType.SUBADMIN };
    const { search, fromDate, toDate, page, limit, type } = validatedBody;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (type) {
      query.status = type;
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await userModel.paginate(query, options);
  },
  agentPaginateSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE }, userType: userType.AGENT };
    const { search, fromDate, toDate, page, limit, status1 } = validatedBody;
    console.log("jnbnbnbnbbnbnbnbnnnnnnnnnn", validatedBody);
    if (search) {
      query.$or = [
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ["$firstName", " ", "$surName"] },
              regex: search,
              options: "i",
            },
          },
        },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
        { companyName: { $regex: search, $options: "i" } },
      ];
    }
    if (status1) {
      query.status = status1;
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
      populate: { path: "vehicleType" },
    };
    return await userModel.paginate(query, options);
  },
  expertPaginateSearch: async (validatedBody) => {
    let query = { status: { $ne: status.DELETE }, userType: userType.EXPERT };
    const { search, fromDate, toDate, page, limit, status1 } = validatedBody;
    if (search) {
      query.$or = [
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ["$firstName", " ", "$surName"] },
              regex: search,
              options: "i",
            },
          },
        },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
        { companyName: { $regex: search, $options: "i" } },
      ];
    }
    if (status1) {
      query.status = status1;
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
      populate: { path: "trade" },
    };
    return await userModel.paginate(query, options);
  },

  findAllUser: async (query) => {
    return await userModel.find(query);
  },

  paginateSearchAll: async (validatedBody) => {
    let query = {
      status: { $ne: status.DELETE },
      userType: { $nin: [userType.ADMIN, userType.SUBADMIN] },
    };
    const { search, fromDate, toDate, page, limit, userType1 } = validatedBody;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await userModel.paginate(query, options);
  },
  async userWithAggregation(validateBody) {
    let data = [];
    if (validateBody.type == "AGENT") {
      data.push(
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: [
                parseFloat(validateBody.lat),
                parseFloat(validateBody.lng),
              ],
            },
            spherical: true,
            distanceField: "distance",
            // "distanceMultiplier": 0.000621371,
            maxDistance: 20,
          },
        },
        {
          $match: {
            status: status.ACTIVE,
          },
        },
        {
          $lookup: {
            from: "service",
            localField: "trade",
            foriegnField: "_id",
            as: "tradeDetails",
          },
        },
        {
          $match: {
            trade: { $in: validateBody.serviceId },
          },
        }
      );
    } else {
      data.push(
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: [
                parseFloat(validateBody.lat),
                parseFloat(validateBody.lng),
              ],
            },
            spherical: true,
            distanceField: "distance",
            // "distanceMultiplier": 0.000621371,
            maxDistance: 20,
          },
        },
        {
          $match: {
            status: status.ACTIVE,
          },
        },
        {
          $lookup: {
            from: "vehicle",
            localField: "vehicleType",
            foriegnField: "_id",
            as: "vehicleDetails",
          },
        }
      );
    }
    let aggregate = userModel.aggregate(data);
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 15,
      sort: { createdAt: -1 },
    };
    return await userModel.aggregatePaginate(aggregate, options);
  },
  paginateSearchWithoutLogininUser: async (validatedBody, userId) => {
    let query = { _id: { $ne: userId }, status: { $ne: status.DELETE } };
    const { search, status1, fromDate, toDate, page, limit } = validatedBody;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { mobileNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (fromDate && !toDate) {
      query.createdAt = { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) };
    }
    if (!fromDate && toDate) {
      query.createdAt = { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) };
    }
    if (fromDate && toDate) {
      query.$and = [
        { createdAt: { $gte: new Date(fromDate).setUTCHours(0, 0, 0, 0) } },
        { createdAt: { $lte: new Date(toDate).setUTCHours(24, 0, 0, 0) } },
      ];
    }
    let options = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 200,
      sort: { createdAt: -1 },
      select: ["firstName", "lastName", "profilePic", "mobileNumber"],
    };
    let data = await userModel.paginate(query, options);
    return data;
  },
  messageList1: async (userId) => {
    const pipeline = [
      [
        { $match: { receiverId: { $ne: mongoose.Types.ObjectId(userId) } } },
        {
          $lookup: {
            from: "users",
            localField: "receiverId",
            foreignField: "_id",
            as: "userData",
          },
        },
        // { $lookup: { from: "users", localField: "senderId", foreignField: "_id", as: "userData" } },
        {
          $project: {
            _id: 1,
            senderId: 1,
            receiverId: 1,
            messages: 1,
            "userData.firstName": 1,
            "userData.lastName": 1,
            "userData.profilePic": 1,
          },
        },
        { $sort: { createdAt: -1 } },
      ],
    ];
    return await chattingModel.aggregate(pipeline);
    //  return await chattingModel.find(query);
  },
  individualVsOrganizationWorkGraph: async (userId) => {
    let pipeline = [
      {
        '$lookup': {
          'from': 'serviceproviders',
          'localField': 'availableServiceProvider',
          'foreignField': '_id',
          'as': 'availableServiceProvider'
        }
      }, {
        '$unwind': {
          'path': '$availableServiceProvider'
        }
      }, {
        '$lookup': {
          'from': 'users',
          'localField': 'availableServiceProvider.userId',
          'foreignField': '_id',
          'as': 'availableServiceProvider.userId'
        }
      }, {
        '$unwind': {
          'path': '$availableServiceProvider.userId'
        }
      },
      {
        '$match': {
          'availableServiceProvider.userId._id': ObjectId(userId),
          'workStatus': 'COMPLETED'
        }
      }
    ]
    let aggregate = jobModel.aggregate(pipeline)
    const options = {
      sort: { createdAt: -1 }
    };
    let allCompletedWork = await jobModel.aggregatePaginate(aggregate, options);
    const groupedData = {
      January: { Individual: 0, Organization: 0 },
      February: { Individual: 0, Organization: 0 },
      March: { Individual: 0, Organization: 0 },
      April: { Individual: 0, Organization: 0 },
      May: { Individual: 0, Organization: 0 },
      June: { Individual: 0, Organization: 0 },
      July: { Individual: 0, Organization: 0 },
      August: { Individual: 0, Organization: 0 },
      September: { Individual: 0, Organization: 0 },
      October: { Individual: 0, Organization: 0 },
      November: { Individual: 0, Organization: 0 },
      December: { Individual: 0, Organization: 0 }
    };
    const getMonthName = (date) => {
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      return monthNames[date.getMonth()];
    };
    for (let work of allCompletedWork.docs) {
      const createdAt = new Date(work.createdAt);
      const month = getMonthName(createdAt);
      const userType = work.availableServiceProvider.userId.userType;
      if (userType === "INDIVIDUAL") {
        groupedData[month].Individual += 1;
      } else if (userType === "ORGANIZATION") {
        groupedData[month].Organization += 1;
      }
    };
    return groupedData;
  },
  mediaAnalysisGraph: async (userId) => {
    let allMedia = await mediaModel.find({publishStatus: 'ACTIVE', userId: userId});
    const groupedData = {
      January: 0,
      February: 0,
      March: 0,
      April: 0,
      May: 0,
      June: 0,
      July: 0,
      August: 0,
      September: 0,
      October: 0,
      November: 0,
      December: 0
    };
    const getMonthName = (date) => {
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      return monthNames[date.getMonth()];
    };
    for (let media of allMedia) {
      const createdAt = new Date(media.createdAt);
      const month = getMonthName(createdAt);
      groupedData[month] += 1;
    }
    return groupedData;
  },
  mediaDownloadsGraph: async (userId) => {
    let allMedia = await mediaDownloadModel.find({userId: userId});
    const groupedData = {
      January: 0,
      February: 0,
      March: 0,
      April: 0,
      May: 0,
      June: 0,
      July: 0,
      August: 0,
      September: 0,
      October: 0,
      November: 0,
      December: 0
    };
    const getMonthName = (date) => {
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      return monthNames[date.getMonth()];
    };
    for (let media of allMedia) {
      const createdAt = new Date(media.createdAt);
      const month = getMonthName(createdAt);
      groupedData[month] += 1;
    }
    return groupedData;
  },


  getAffiliatedMembers: async (user, query) => {
    const affiliatedUsers = await userModel
      .find({ parent: user, status: { $ne: "DELETE" }, ...query }) // Merge query conditions
      .select("-password");
    return affiliatedUsers;
  },
  
  

  getAffiliatedMember: async (id)=>{
    const affiliatedUsers= await userModel.find({ _id: id }).select("-password"); 
    return affiliatedUsers;
  }

};

module.exports = { userServices };
