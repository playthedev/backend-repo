import Config from "config";
import Routes from "./routes";
import Server from "./common/server";

// const dbUrl = `mongodb://${Config.get("databaseHost")}:${Config.get(
//   "databasePort"
// )}/${Config.get("databaseName")}`;



// const dbUrl =
//   "mongodb+srv://rishabhmaruya447:oEPTshB8TV1sCLKD@project.au6n5xe.mongodb.net/peter?retryWrites=true&w=majority&appName=project";

const dbUrl = 'mongodb+srv://arishkhan3312_db_user:8CoIffhRit5yA8zj@cluster0.tyzzmxc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

const server = new Server()
  .router(Routes)
  .configureSwagger(Config.get("swaggerDefinition"))
  .handleError()
  .configureDb(dbUrl)
  .then((_server) => _server.listen(Config.get("port")));

export default server;



