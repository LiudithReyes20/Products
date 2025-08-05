sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "alfagroup/products/model/formatterProducts",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/Token",
    "sap/ui/model/json/JSONModel"

],
    function (Controller, formatterProducts, Filter, FilterOperator, Fragment, Token, JSONModel) {
        "use strict";

        return Controller.extend("alfagroup.products.controller.product", {

            formatter: formatterProducts,

            onInit: function () {
                var oView = this.getView();
                var oModel = new sap.ui.model.json.JSONModel({
                    RS1: [0, 50]
                });
                oView.setModel(oModel);

                var oTable = oView.byId("tableProducts");
                var oLabel = oView.byId("productCountLabel");

                oTable.attachUpdateFinished(function (oEvent) {
                    var iCount = oEvent.getParameter("total");
                    oLabel.setText("Products (" + iCount + ")");
                });

                var oSelect = this.byId("selectAvailability");

                oSelect.attachBeforeOpen(function () {
                    setTimeout(function () {
                        $(".sapMSelectListItem").each(function () {
                            var sText = $(this).text().trim();
                            if (sText === "Low Availability") {
                                $(this).css("color", "#f53232");
                            } else if (sText === "Availability") {
                                $(this).css("color", "#e76500");
                            } else if (sText === "High Availability") {
                                $(this).css("color", "#30914c");
                            }
                        });
                    }, 20);
                });

                var oSelectDiscontinued = this.byId("selectDiscontinued");

                oSelectDiscontinued.attachBeforeOpen(function () {
                    setTimeout(function () {
                        $(".sapMSelectListItem").each(function () {
                            var sText = $(this).text().trim();
                            if (sText === "Discontinued") {
                                $(this).css("color", "#f53232");
                            } else if (sText === "Availability") {
                                $(this).css("color", "#30914c");
                            }
                        });
                    }, 20);
                });
            },
            onChangeAvailability: function (oEvent) {
                var sSelectedText = oEvent.getParameter("selectedItem").getText();
                var $label = this.byId("selectAvailability").$().find(".sapMSltLabel");

                $label.removeClass("low-availability medium-availability high-availability");

                if (sSelectedText === "Low Availability") {
                    $label.addClass("low-availability");
                } else if (sSelectedText === "Availability") {
                    $label.addClass("medium-availability");
                } else if (sSelectedText === "High Availability") {
                    $label.addClass("high-availability");
                }
            },
            onChangeDiscontinued: function (oEvent) {
                var sSelectedText = oEvent.getParameter("selectedItem").getText();
                var $label = this.byId("selectDiscontinued").$().find(".sapMSltLabel");

                $label.removeClass("discontinued available");
                
                if (sSelectedText === "Discontinued") {
                    $label.addClass("discontinued");
                } else if (sSelectedText === "Availability") {
                    $label.addClass("available");
                }
            },
            onFilter: function () {
                var oView = this.getView();

                var sProductID = oView.byId("inputProductID").getValue();
                var aCompanyTokens = oView.byId("multiCompanyName").getTokens();
                var aCategoryTokens = oView.byId("multiCategoryName").getTokens();
                var sAvailability = oView.byId("selectAvailability").getSelectedKey();
                var aFilters = [];


                if (sProductID) {
                    aFilters.push(new Filter("ProductID", FilterOperator.EQ, sProductID));
                }


                if (aCompanyTokens.length > 0) {
                    var aCompanyFilters = aCompanyTokens.map(function (oToken) {
                        return new Filter("Supplier/CompanyName", FilterOperator.Contains, oToken.getText());
                    });
                    aFilters.push(new Filter({ filters: aCompanyFilters, and: false }));
                }


                if (aCategoryTokens.length > 0) {
                    var aCategoryFilters = aCategoryTokens.map(function (oToken) {
                        return new Filter("Category/CategoryName", FilterOperator.Contains, oToken.getText());
                    });
                    aFilters.push(new Filter({ filters: aCategoryFilters, and: false }));
                }


                if (sAvailability) {
                    let oAvailabilityFilter;
                    if (sAvailability === "Low Availability") {
                        oAvailabilityFilter = new Filter("UnitsInStock", FilterOperator.LT, 10);
                    } else if (sAvailability === "Availability") {
                        oAvailabilityFilter = new Filter({
                            filters: [
                                new Filter("UnitsInStock", FilterOperator.GE, 10),
                                new Filter("UnitsInStock", FilterOperator.LE, 20)
                            ],
                            and: true
                        });
                    } else if (sAvailability === "High Availability") {
                        oAvailabilityFilter = new Filter("UnitsInStock", FilterOperator.GT, 20);
                    }

                    if (oAvailabilityFilter) {
                        aFilters.push(oAvailabilityFilter);
                    }
                }

                var sDiscontinued = oView.byId("selectDiscontinued").getSelectedKey();
                if (sDiscontinued === "true" || sDiscontinued === "false") {
                    aFilters.push(new Filter("Discontinued", FilterOperator.EQ, sDiscontinued === "true"));
                }

                var aRange = oView.getModel().getProperty("/RS1");
                if (aRange && aRange.length === 2) {
                    var iMin = aRange[0];
                    var iMax = aRange[1];
                    aFilters.push(new Filter("ReorderLevel", FilterOperator.BT, iMin, iMax));
                }


                var oTable = oView.byId("tableProducts");
                var oBinding = oTable.getBinding("items");
                oBinding.filter(aFilters);
            },
            onClearFilter: function () {
                var oView = this.getView();
                oView.byId("inputProductID").setValue("");
                oView.byId("selectAvailability").setSelectedKey("");
                oView.byId("multiCompanyName").removeAllTokens();
                oView.byId("multiCategoryName").removeAllTokens();
                oView.byId("selectDiscontinued").setSelectedKey("");
                oView.getModel().setProperty("/RS1", [0, 50]);

                var oTable = oView.byId("tableProducts");
                var oBinding = oTable.getBinding("items");
                oBinding.filter([]);
            },
            showDetailsProducts: function (oEvent) {
                var oItem = oEvent.getSource();
                var sProductID = oItem.getBindingContext("odataNorthwind").getProperty("ProductID");

                this.getOwnerComponent().getRouter().navTo("ProductDetails", {
                    ProductID: sProductID
                });
            },
            handleValueHelpCompanyName: function (oEvent) {
                var oView = this.getView();

                if (!this._oCompanyDialog) {
                    Fragment.load({
                        id: oView.getId(),
                        name: "alfagroup.products.fragment.CompanyDialog",
                        controller: this
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        oDialog.setModel(this.getView().getModel("odataNorthwind"));
                        this._oCompanyDialog = oDialog;
                        oDialog.open();
                    }.bind(this));
                } else {
                    this._oCompanyDialog.open();
                }
            },
            onConfirmCompanyName: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                if (oSelectedItem) {
                    var sText = oSelectedItem.getTitle();
                    var oToken = new Token({ key: sText, text: sText });
                    this.getView().byId("multiCompanyName").addToken(oToken);
                }
            },
            onSearchCompanyName: function (oEvent) {
                var sValue = oEvent.getParameter("value");
                var oFilter = new sap.ui.model.Filter("CompanyName", sap.ui.model.FilterOperator.Contains, sValue);
                oEvent.getSource().getBinding("items").filter([oFilter]);
            },
            onCancelCompanyName: function () {
                if (this._oCompanyDialog && typeof this._oCompanyDialog.close === "function") {
                    this._oCompanyDialog.close();
                }
            },
            handleValueHelpCategoryName: function () {
                var oView = this.getView();

                if (!this._oCategoryDialog) {
                    Fragment.load({
                        id: oView.getId(),
                        name: "alfagroup.products.fragment.CategoryDialog",
                        controller: this
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        oDialog.setModel(oView.getModel("odataNorthwind"));
                        this._oCategoryDialog = oDialog;
                        oDialog.open();
                    }.bind(this));
                } else {
                    this._oCategoryDialog.open();
                }
            },
            onConfirmCategoryName: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                if (oSelectedItem) {
                    var sText = oSelectedItem.getTitle();
                    var oToken = new sap.m.Token({ key: sText, text: sText });
                    this.getView().byId("multiCategoryName").addToken(oToken);
                }
            },
            onSearchCategoryName: function (oEvent) {
                var sValue = oEvent.getParameter("value");
                var oFilter = new sap.ui.model.Filter("CategoryName", sap.ui.model.FilterOperator.Contains, sValue);
                oEvent.getSource().getBinding("items").filter([oFilter]);
            },
            onCancelCategoryName: function () {
                if (this._oCategoryDialog && typeof this._oCategoryDialog.close === "function") {
                    this._oCategoryDialog.close();
                }
            },
            onSliderChange: function (oEvent) {
                var aRange = oEvent.getSource().getRange();
                this.getView().getModel().setProperty("/RS1", aRange);
            },
            onExportExcel: function () {
                //aqui accedemos a la tabla con el byId
                var oTable = this.byId("tableProducts");
                //aqui accedemos a los items osea al contenido de la tabla
                var aItems = oTable.getItems();
                //creamos un array para guardar los items que tengamos en ese momento en la tabla
                var aExportData = [];
                //aqui comienza el blucle 
                var that = this;
                //accedemos al blucle el cual recorrerara todos los items para saber su infromacion
                aItems.forEach(function (oItem) {
                    //creamos la variable cell el cual lo pondremos para que el bucle pueda recorrer los itemms
                    var cells = oItem.getCells();
                    //se le asigna una variable a nuetsro item para despues usarla y exportarla en el XLSX accedemos al variable cell y el [] tiene que ri enumerado por numero 
                    //de fila asi como este en nuetsra tabla para evitar confucion del las tabla a la hora de exportar y con el ggetText extraermos la informacion de la tabla

                    var productID = cells[0].getText();
                    var productName = cells[1].getText();
                    var companyName = cells[2].getText();
                    var categoryName = cells[3].getText();
                    var quantityPerUnit = cells[4].getText();
                    var unitPrice = cells[5].getText();
                    var unitsInStock = cells[6].getText();
                    var availability = that.formatter.formatAvailabilityText(parseInt(unitsInStock, 10));
                    var unitsOnOrder = cells[8].getText();
                    var reorderLevel = cells[9].getText();
                    var discontinuedStatus = cells[10].getText();
                    //aqui exportamos y le damos el nombre que queramos que tenga en la tabla y recuperamos infromacion con la variable que agignamos anteriormente 
                    aExportData.push({
                        "Product ID": productID,
                        "Product Name": productName,
                        "Company Name": companyName,
                        "Category Name": categoryName,
                        "Quantity Per Unit": quantityPerUnit,
                        "Unit Price": unitPrice,
                        "Units In Stock": unitsInStock,
                        "Availability": availability,
                        "Units On Order": unitsOnOrder,
                        "Reorder Level": reorderLevel,
                        "Discontinued": discontinuedStatus
                    });
                });

                var ws = XLSX.utils.json_to_sheet(aExportData);//creamos una nueva hora con la infromacion de los items
                var wb = XLSX.utils.book_new();//creamos un nuevo libro de excel
                XLSX.utils.book_append_sheet(wb, ws, "Products");//agrega la hora con nuestra informacion a un nuevo libro
                XLSX.writeFile(wb, "Products.xlsx");//guarda el libro con el titulo Products.xlsx
            },
            downloadpdf: function () {
                var oTable = this.byId("tableProducts");
                var aItems = oTable.getItems();
                var rows = [];
            
                var headers = [
                    "Product ID",
                    "Product Name",
                    "Company Name",
                    "Category Name",
                    "Quantity Per Unit",
                    "Unit Price",
                    "Units In Stock",
                    "Availability",
                    "Units On Order",
                    "Reorder Level",
                    "Discontinued"
                ];
            
                aItems.forEach(function (oItem) {
                    var cells = oItem.getCells();
            
                    var productID = cells[0].getText() || "";
                    var productName = cells[1].getText() || "";
                    var companyName = cells[2].getText() || "";
                    var categoryName = cells[3].getText() || "";
                    var quantityPerUnit = cells[4].getText() || "";
                    var unitPrice = cells[5].getText() || "";
                    var unitsInStock = cells[6].getText() || "";
            
                    var unitsInStockNum = parseInt(unitsInStock, 10);
                    var availabilityText = "";
                    if (unitsInStockNum < 10) {
                        availabilityText = "Low Availability";
                    } else if (unitsInStockNum <= 20) {
                        availabilityText = "Availability";
                    } else {
                        availabilityText = "High Availability";
                    }
            
                    var unitsOnOrder = cells[8].getText() || "";
                    var reorderLevel = cells[9].getText() || "";
                    var discontinued = cells[10].getText() || "";
            
                    var row = [
                        productID,
                        productName,
                        companyName,
                        categoryName,
                        quantityPerUnit,
                        unitPrice,
                        unitsInStock,
                        availabilityText,
                        unitsOnOrder,
                        reorderLevel,
                        discontinued
                    ];
            
                    rows.push(row);
                });
            
                var docDefinition = {
                    pageSize: 'A4',
                    pageOrientation: 'landscape',
                    pageMargins: [20, 20, 20, 20],
                    content: [
                        {
                            style: "header",
                            alignment: "center",
                            text: "PRODUCTS"
                        }, 
                        {
                            table: {
                                headerRows: 1,
                                widths: ['auto', 'auto', 120, 120, 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                                body: [headers, ...rows]
                            }
                        }
                    ],
                    styles: {
                        header: {
                            fontSize: 16,
                            bold: true
                        }
                    },
                    defaultStyle: {
                        fontSize: 9
                    }
                };
            
                pdfMake.createPdf(docDefinition).download("products.pdf");
            }
            

        });
    });
