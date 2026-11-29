const {withInfoPlist}=require('expo/config-plugins');
module.exports=function audioOnly(config){return withInfoPlist(config,config=>{delete config.modResults.NSCameraUsageDescription;return config;});};
