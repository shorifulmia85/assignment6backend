"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverStatus = exports.IStatus = exports.Role = void 0;
var Role;
(function (Role) {
    Role["RIDER"] = "RIDER";
    Role["DRIVER"] = "DRIVER";
    Role["ADMIN"] = "ADMIN";
})(Role || (exports.Role = Role = {}));
var IStatus;
(function (IStatus) {
    IStatus["ACTIVE"] = "ACTIVE";
    IStatus["INACTIVE"] = "INACTIVE";
    IStatus["BLOCKED"] = "BLOCKED";
})(IStatus || (exports.IStatus = IStatus = {}));
var DriverStatus;
(function (DriverStatus) {
    DriverStatus["pending"] = "PENDING";
    DriverStatus["approved"] = "APPROVED";
    DriverStatus["suspended"] = "SUSPENDED";
    DriverStatus["rejected"] = "REJECTED";
})(DriverStatus || (exports.DriverStatus = DriverStatus = {}));
