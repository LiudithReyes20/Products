sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "alfagroup/products/model/formatterProducts"

], function(Controller, formatterProducts) {
    "use strict";

    return Controller.extend("alfagroup.products.controller.detailsProduct", {

      formatter: formatterProducts,

        onInit: function () {
        this.getOwnerComponent().getRouter().getRoute("ProductDetails").attachPatternMatched(this._onObjectMatched, this);
        },
        _onObjectMatched: function (oEvent) {
          var sProductID = oEvent.getParameter("arguments").ProductID;
          var sPath = "/Products(" + sProductID + ")";
    
          this.getView().bindElement({
            path: "odataNorthwind>" + sPath,
            parameters: {
              expand: "Category,Supplier"
            }
          });
        },
        onBackDetails: function () {
          var oHistory = sap.ui.core.routing.History.getInstance();
          var sPreviousHash = oHistory.getPreviousHash();
          var oRouter = this.getOwnerComponent().getRouter();
    
          if (!sPreviousHash || sPreviousHash.includes("product")) {
    
            oRouter.navTo("Routeproduct", {}, true);
          } else {
    
            window.history.go(-1);
          }
        },
        formatPhoto: function (picture) {
          if (!picture || typeof picture !== "string") {
            return "";
          }
          return "data:image/png;base64," + picture.substring(104);
        }
    });
});
