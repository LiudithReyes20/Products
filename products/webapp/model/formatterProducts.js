sap.ui.define([

], function () {

    "use strict";
  
    return {

      formatAvailabilityText: function (unitsInStock) {

        if (unitsInStock < 10) {
          return "Low Availability";
        } else if (unitsInStock <= 20) {
          return "Availability";
        } else {
          return "High Availability";
        }
      },
  
      formatAvailabilityState: function (unitsInStock) {
        
        if (unitsInStock < 10) {
          return "Error"; 
        } else if (unitsInStock <= 20) {
          return "Warning";
        } else {
          return "Success"; 
        }
      },
      formatAvailabilityIcon: function (unitsInStock) {
        if (unitsInStock < 10) {
          return "sap-icon://error"; 
        } else if (unitsInStock <= 20) {
          return "sap-icon://alert";            
        } else {
          return "sap-icon://status-positive";           
        }
      }
    };
  });