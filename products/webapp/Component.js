sap.ui.define([
    "sap/ui/core/UIComponent",
    "alfagroup/products/model/models",
    "sap/ui/core/theming/Parameters",
    "sap/ui/core/theming/ThemeManager"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("alfagroup.products.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();

            // Importar el CSS custom
            jQuery.sap.includeStyleSheet("css/style.css");
        }
    });
});