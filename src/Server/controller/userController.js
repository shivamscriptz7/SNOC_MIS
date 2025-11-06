/*
 * Project Name: BSNL_CONS_MIS.
 * Date: 13/04/2023
 * Author:Kajal Gulyani
 * Contact: Echelon Edge MIS Development Team.
 * Copyright: Echelon Edge Pvt. Ltd.
 */
"use strict"
const { dbConnection } = require("../CommonFiles/connection");
// const pool = require('../CommonFiles/connection');
const userCtrl = {};
const oracledb = require('oracledb');
const auth = require("../CommonFiles/authService");
const commonFunction = require("../CommonFiles/commonFunction");
const CryptoJS = require("crypto-js");
const bcrypt = require('bcryptjs');
const mail = require('../CommonFiles/mailService');
const { async, catchError } = require('rxjs');
const socketService = require('../CommonFiles/socket_server')
//let client;
const sceretEncrypt_Decryptkey = require('../../../config.json')

// const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(echelonedge.com)$/
const emailRegex = /^[a-zA-Z]+[a-zA-Z0-9._-]+@(echelonedge.com)$/
const singleSpaceValidation = /^[a-zA-Z0-9-_](\s?[a-zA-Z0-9-_]){0,50}$/
//const singleSpace = /^[a-zA-Z0-9-_](\s?[a-zA-Z0-9-_]){0,50}$/

//const alphabet=
var dbCon;
var myCon = dbConnection.then((client) => {
    dbCon = client;
    // console.log("PostgreSQL client assigned in usercontroller:", new Date());
}).catch((err) => {
    console.error("Error assigning PostgreSQL client in usercontroller:", err.message, new Date());
});





userCtrl.customValidations = (req, res, validation_obj) => {
    for (let i = 0; i < validation_obj.length; i++) {
        //check key is available or not in req.body
        if (req.body[Object.keys(validation_obj[i])]) {
            let bodyVaule = req.body[Object.keys(validation_obj[i])];
            if (typeof Object.values(validation_obj[i])[0][2] == typeof bodyVaule) {
                if (!Object.values(validation_obj[i])[0][0].test(typeof bodyVaule == typeof "" ? bodyVaule?.trim() : bodyVaule)) {
                    return ([{ ERR: 'X', MSG: "Enter " + Object.keys(validation_obj[i]) + " valid data." }]);
                }
            } else {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " Should be in " + typeof Object.values(validation_obj[i])[0][2] + " format." }]);
            }
            //check regex with req.body

        } else {
            //check required fields
            if (Object.values(validation_obj[i])[0][1] == 1) {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " is required field." }]);
            }
        }
    }
    return 0;

}

userCtrl.customValidationSignIn = (req, res, validation_obj) => {
    for (let i = 0; i < validation_obj.length; i++) {
        //check key is available or not in req.body
        if (req.body[Object.keys(validation_obj[i])]) {
            let bodyVaule = req.body[Object.keys(validation_obj[i])];
            if (typeof Object.values(validation_obj[i])[0][2] == typeof bodyVaule) {
                if (!Object.values(validation_obj[i])[0][0].test(typeof bodyVaule == typeof "" ? bodyVaule?.trim() : bodyVaule)) {
                    return ([{ ERR: 'X', MSG: "Enter " + Object.keys(validation_obj[i]) + " valid data." }]);
                }
            } else {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " Should be in " + typeof Object.values(validation_obj[i])[0][2] + " format." }]);
            }
            //check regex with req.body

        } else {
            //check required fields
            if (Object.values(validation_obj[i])[0][1] == 1) {
                return ([{ ERR: 'X', MSG: "Username & Password is required field." }]);
            }
        }
    }
    return 0;

}


userCtrl.customValidationsNew = (req, res, validation_obj) => {
    for (let i = 0; i < validation_obj.length; i++) {
        //check key is available or not in req.body
        if (req.body.data[Object.keys(validation_obj[i])]) {
            let bodyVaule = req.body.data[Object.keys(validation_obj[i])];
            if (typeof Object.values(validation_obj[i])[0][2] == typeof bodyVaule) {
                if (!Object.values(validation_obj[i])[0][0].test(typeof bodyVaule == typeof "" ? bodyVaule?.trim() : bodyVaule)) {
                    return ([{ ERR: 'X', MSG: "Enter " + Object.keys(validation_obj[i]) + " valid data." }]);
                }
            } else {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " Should be in " + typeof Object.values(validation_obj[i])[0][2] + " format." }]);
            }
            //check regex with req.body

        } else {
            //check required fields
            if (Object.values(validation_obj[i])[0][1] == 1) {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " is required field." }]);
            }
        }
    }
    return 0;

}


userCtrl.customValidationsEncryptDecryption = (req, res, validation_obj) => {
    for (let i = 0; i < validation_obj.length; i++) {
        //check key is available or not in req.body
        if (req[Object.keys(validation_obj[i])]) {
            let bodyVaule = req[Object.keys(validation_obj[i])];
            if (typeof Object.values(validation_obj[i])[0][2] == typeof bodyVaule) {
                if (!Object.values(validation_obj[i])[0][0].test(typeof bodyVaule == typeof "" ? bodyVaule?.trim() : bodyVaule)) {
                    return ([{ ERR: 'X', MSG: "Enter " + Object.keys(validation_obj[i]) + " valid data." }]);
                }
            } else {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " Should be in " + typeof Object.values(validation_obj[i])[0][2] + " format." }]);
            }
            //check regex with req.body

        } else {
            //check required fields
            if (Object.values(validation_obj[i])[0][1] == 1) {
                return ([{ ERR: 'X', MSG: Object.keys(validation_obj[i]) + " is required field." }]);
            }
        }
    }
    return 0;

}


userCtrl.signIn = async (req, res) => {
    try {
        // Wait for dbCon to be assigned

        // Validate input data
        let validation = userCtrl.customValidationSignIn(req, res, [
            { userName: [/^.{1,100}$/, 1, ""] },
            { password: [/^.{1,100}$/, 1, ""] }
        ]);

        if (validation !== 0) {
            return res.end(commonFunction.getErrorResponse(validation));
        }

        let { userName, password } = req.body;
        let decryptedPassword = CryptoJS.AES.decrypt(password, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);

        const params = [
            userName,
            decryptedPassword,
        ];

        const sql = `SELECT * FROM public.user_login($1,$2)`;
        const result = await dbCon.query(sql, params);
        const data = result?.rows[0].user_data;
        const finalData = [data];

        const getPermData = result?.rows[0].permissions || [];

        // console.log(finalData, "userFinaldata");
        // console.log(getPermData, "userPermdata")




        // Convert MODULES array -> JSON string
        let permData = getPermData.map(row => {
            return {
                ROLE_ID: row.ROLE_ID,
                MODULES: JSON.stringify(row.MODULES)  // yahan convert
            };
        });



        if (finalData[0].ERR === 'X') {

            return res.end(commonFunction.getLoginErrRes(finalData, finalData[0].ERR, finalData[0].MSG));
        } else {

            // Generate token for authentication
            let token = auth.generateToken(finalData);
            const responseObj = { token };

            res.end(commonFunction.getLoginSuccessResponse(finalData, responseObj, permData));

            if (socketService.isUserLoggedIn(finalData[0].USER_ID)) {
                socketService.singleUserLogout(finalData[0].USER_ID);
            }
            socketService.singleUserLogin(finalData[0].USER_ID);
        }

    } catch (error) {
        // Rollback transaction on error
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
    // Note: No client.release() here since dbCon is reused across requests
};


userCtrl.updateUserProfile = async (req, res) => {
    try {
        // ✅ Validations
        let data_obj = [
            { first_name: [/^[a-zA-Z ]{0,50}$/, 1, ""] },
            { last_name: [/^[a-zA-Z ]{0,50}$/, 0, ""] },
            { user_contact: [/^((\\+91-?)|0)?[0-9]{10}$/, 1, ""] },
        ];
        let validation = userCtrl.customValidations(req, res, data_obj);

        if (validation != 0) {
            return res.end(commonFunction.getErrorResponse(validation));
        }

        // ✅ Data from request
        const data = req.body;

        // PostgreSQL call
        const sql = `SELECT * FROM update_user_profile_dummy($1, $2, $3, $4, $5)`;
        const values = [
            data.first_name?.trim(),
            data.last_name?.trim(),
            data.user_contact?.trim(),
            data.user_image,
            parseInt(data.user_id)  // make sure user_id is integer
        ];

        const result = await dbCon.query(sql, values); // dbCon = pg client

        // result.rows will have one row: { err, msg }
        const finalData = result.rows;
       

        // Convert keys to uppercase
        const finalDataUpper = finalData.map(row => ({
            ERR: row.err,
            MSG: row.msg
        }));


        if (finalDataUpper[0].err === 'X') {
            res.end(commonFunction.getLoginErrRes(finalDataUpper, finalDataUpper[0].err, finalDataUpper[0].msg));
        } else {
            res.end(commonFunction.getSuccessResponse(finalDataUpper, '', ''));
        }

    } catch (error) {
        console.log(error);
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
};

// used for update user profile Pic
userCtrl.updateUserProfilePic = async (req, res) => {
    try {
        const data = req.body;

        // PostgreSQL function call
        const sql = `SELECT * FROM update_remove_profile_pic($1, $2)`;
        const values = [
            parseInt(data.user_id),    // Ensure integer
            data.user_image || ''      // Default to empty string if null
        ];

        const result = await dbCon.query(sql, values); // dbCon = pg client

        // Convert keys to uppercase for consistency
        const finalData = result.rows.map(row => ({
            ERR: row.err,
            MSG: row.msg
        }));

        if (finalData[0].ERR === 'X') {
            res.end(commonFunction.getLoginErrRes(finalData, finalData[0].ERR, finalData[0].MSG));
        } else {
            res.end(commonFunction.getSuccessResponse(finalData, '', ''));
        }

    } catch (error) {
        console.log(error);
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
};

// used for reset password
userCtrl.resetUserPswd = async (req, res) => {

    try {
        let data_obj = [
            { user_id: [/^\d{1,15}$/, 1, 1] },
            { email_id: [emailRegex, 1, ""] },
            { new_pswd: [/^.{1,100}$/, 1, ""] }
        ]
        let validation = userCtrl.customValidations(req, res, data_obj);
        if (validation == 0) {
            const userId = req.body.user_id ? Number(req.body.user_id) : null;
            let pswdHistory = false;
            let { email_id, new_pswd, randomPswd } = req.body;
            let pswd = CryptoJS.AES.decrypt(new_pswd, sceretEncrypt_Decryptkey.encrypt_decryptKey);
            new_pswd = pswd.toString(CryptoJS.enc.Utf8);
            // let hashedPassword = bcrypt.hashSync(new_pswd, 8);




            const result = await dbCon.query(
                `SELECT get_user_pswd_log($1, $2)`,
                [userId, new_pswd]
            );

            const logData = result.rows;

            if (logData[0]?.ERR === 'X') {
                res.end(commonFunction.getLoginErrRes(logData, logData[0].ERR, logData[0].MSG));
            }
            else {
                // const result = await dbCon.query(
                //     `SELECT reset_pswd($1, $2)`,
                //     [req.body.email_id, new_pswd]
                // );
                // const finalData = result.rows;

                const result = await dbCon.query(
                    `SELECT reset_pswd($1, $2) AS data`,
                    [req.body.email_id, new_pswd]
                );

                let finalData = result.rows[0]?.data;



                if (finalData[0].ERR == 'X') {
                    res.end(commonFunction.getErrorResponse(finalData[0]));
                } else {
                    updatePswdLog(userId, new_pswd, userId);
                    res.end(commonFunction.getSuccessResponse(finalData, '', ''));


                }
            }
        } else {
            res.end(commonFunction.getErrorResponse(validation));
        }
    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }
}

// used for resetUser password from Userlisting
userCtrl.resetUserPassword = async (req, res) => {
    try {
        let pswd = generateRandomPswd();

        const result = await dbCon.query(
            `SELECT reset_user_pswd($1, $2) AS data`,
            [req.body.USER_EMAIL, pswd]
        );

        let finalData = result.rows[0]?.data;

        // If returned as text, parse it
        if (typeof finalData === 'string') {
            finalData = JSON.parse(finalData);
        }


        if (finalData[0].ERR == 'X') {
            res.end(commonFunction.getErrorResponse(finalData[0]));
        } else {
            let obj = {
                html: userCtrl.sendEmailTempUserPass(req.body.USER_NAME, pswd),
                subject: "Welcome To EDGE MIS"
            };
            let x = mail.sendEmail(req.body.USER_EMAIL, obj).then(response =>
                response.msg).catch(error =>
                    res.status(500).send(error.message)
                );
            res.end(commonFunction.getSuccessResponse(finalData, '', ''));
        }



    } catch (error) {

    }
}




// used for forgot password
userCtrl.forgotPassword = async (req, res) => {
    try {
        let data_obj = [
            { email_id: [emailRegex, 1, ""] }
        ]
        let validation = userCtrl.customValidations(req, res, data_obj);
        if (validation == 0) {
            let pswd = generateRandomPswd();
            const result = await dbCon.query(
                `SELECT generate_password($1, $2) AS res`,
                [req.body.email_id, pswd]
            );

            const finalData = result.rows[0].res;
            if (finalData[0].ERR === 'X') {
                res.end(commonFunction.getLoginErrRes(finalData[0], finalData[0].ERR, finalData[0].MSG));
            } else {
                let obj = {
                    html: userCtrl.sendEmailTempUserPass(finalData[0].USERNAME, pswd),
                    subject: "Welcome To EDGE MIS"
                };
                let x = mail.sendEmail(req.body.email_id, obj).then(response =>
                    response.msg).catch(error =>
                        res.status(500).send(error.message)
                    );
                res.end(commonFunction.getSuccessResponse(finalData, ''));
            }
        } else {
            res.end(commonFunction.getErrorResponse(validation));
        }
    }
    catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
}


// function used for generate random password
function generateRandomPswd(length = 8) {
    const Allowed = {
        Uppers: "QWERTYUIOPASDFGHJKLZXCVBNM",
        Lowers: "qwertyuiopasdfghjklzxcvbnm",
        Numbers: "1234567890",
        Symbols: "!@#$%^&*"
    }
    const getRandomCharFromString = (str) => str.charAt(Math.floor(Math.random() * str.length))

    let pwd = "";
    pwd += getRandomCharFromString(Allowed.Uppers); //pwd will have at least one upper
    pwd += getRandomCharFromString(Allowed.Lowers); //pwd will have at least one lower
    pwd += getRandomCharFromString(Allowed.Numbers); //pwd will have at least one number
    pwd += getRandomCharFromString(Allowed.Symbols);//pwd will have at least one symbolo
    for (let i = pwd.length; i < length; i++)
        pwd += getRandomCharFromString(Object.values(Allowed).join('')); //fill the rest of the pwd with random characters
    return pwd

}

// used for zone list
userCtrl.getZoneList = async (req, res) => {
    try {

        const sql = 'SELECT * FROM get_zone_list()';
        const result = await dbCon.query(sql);
        const finalData = transformDBResult(result?.rows, ['ZONE_ID']);
        //const finalData = keysToUpperCase(result?.rows);

        if (finalData[0].ERR == 'X') {
            res.end(commonFunction.getErrorResponse(finalData));
        } else {
            res.end(commonFunction.getSuccessResponse(finalData, '', 'Zone List Fetch Successfully'));
        }

    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
}



userCtrl.getRoleList = async (req, res) => {
    try {


        const data = req.query;
        const sortType = data.ordering ? data.ordering.replace('-', '') : '';
        const searchBy = data.search ? data.search.replace(/\\/g, "\\\\").replace(/\"/g, '\\"').replace(/\%/g, '\\%') : '';
        const sortBy = data.ordering && data.ordering.indexOf('-') == 0 ? 'DESC' : 'ASC';
        if (!data.page) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "page is required filed" }]));
        } else if (!data.size) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "size is required filed" }]));
        } else {

            // const params = [req.query.page, req.query.size, req.query.ordering, null, req.query.search];
            const params = [data.page, data.size, searchBy, sortType, sortBy];
            const sql = `SELECT * FROM public.get_role_list($1,$2,$3,$4,$5)`;
            const result = await dbCon.query(sql, params);
            const resultData = result?.rows;

            const upperCaseData = resultData.map(row => {
                const newObj = {};
                for (const key in row) {
                    newObj[key.toUpperCase()] = row[key];
                }
                return newObj;
            });

            // Optional: type fix
            const formattedData = upperCaseData.map(item => ({
                RN: Number(item.RN),
                ROLE_ID: Number(item.ROLE_ID),
                ROLE_NAME: item.ROLE_NAME,
                ROLE_DESC: item.ROLE_DESC,
                CREATED_DATE: item.CREATED_DATE,
                UPDATED_DATE: item.UPDATED_DATE,
                CREATED_BY: Number(item.CREATED_BY),
                UPDATED_BY: Number(item.UPDATED_BY),
                IS_DELETE: Number(item.IS_DELETE),
                IS_ACTIVE: Number(item.IS_ACTIVE),
                TOTAL_COUNT: Number(item.TOTAL_COUNT)
            }));
            // Extract count separately
            const finalData = formattedData.map(({ TOTAL_COUNT, ...rest }) => rest);
            const countData = [{ COUNT: Number(formattedData[0]?.TOTAL_COUNT || 0) }];


            if (finalData) {
                res.end(commonFunction.getSuccessResponse([finalData, countData], '', ''));
            } else {
                res.end(commonFunction.getErrorResponse(finalData.err));
            }

            // if (finalData.ERR == 'X') {
            //     return res.end(commonFunction.getErrorResponse(finalData));
            // }

            // return res.end(commonFunction.getSuccessResponse([finalData, countData], '', ''));
        }

    } catch (error) {
        console.error('getRoleList error:', error);
        return res.end(commonFunction.getErrorResponse(error.toString()));
    }
};







userCtrl.getTypeList = async (req, res) => {
    try {
        const sql = 'SELECT * FROM get_type_details()';
        const result = await dbCon.query(sql);
        const finalData = transformDBResult(result?.rows, ['TYPE_ID']);
        //const finalData = keysToUpperCase(result?.rows);





        // Agar rows empty hai, custom error
        if (!finalData || finalData.length === 0) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: 'X', MSG: 'No type details found' }
                ])
            );
        }

        // Success response
        res.end(commonFunction.getSuccessResponse(finalData, '', 'Type List Fetch Successfully'));

    } catch (error) {
        console.error('getTypeList Error:', error.message);

        // DB ya unexpected error
        res.end(
            commonFunction.getErrorResponse([
                { ERR: 'X', MSG: error.message || 'Internal server error' }
            ])
        );
    }
};

function keysToUpperCase(obj) {
    if (Array.isArray(obj)) {
        return obj.map(keysToUpperCase);
    } else if (obj !== null && typeof obj === 'object') {
        return Object.keys(obj).reduce((acc, key) => {
            acc[key.toUpperCase()] = keysToUpperCase(obj[key]);
            return acc;
        }, {});
    }
    return obj; // primitive value
}


// used for active delete user

// userCtrl.activeDeleteUser = async (req, res) => {
//     let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
//     let paredData = JSON.parse(userPerm);
//     let parsedModules = JSON.parse(paredData.MODULES);
//     let module = parsedModules.filter((item) =>
//         item.module_id === 6);
//     let action_by = req.payload.USER_ID.toString();
//     try {
//         if (module[0].EDIT_ACCESS == 0 && req.body.action_type == 'active') {
//             res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
//         } else if (module[0].DELETE_ACCESS == 0 && req.body.action_type == 'Delete') {
//             res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
//         } else {
//             let data_obj = [
//                 { userId: [/^.{1,100}$/, 1, ""] },
//                 { action_type: [/^.{1,100}$/, 1, ""] },
//                 { action: [/^.{1,100}$/, 1, ""] }
//             ]
//             let validation = userCtrl.customValidations(req, res, data_obj);


//             if (validation == 0) {
//                 const result = await dbCon.execute(
//                     `BEGIN ACTIVE_DELETE_USER(:param_userID,:action_type,:action,:action_by,:del_reason,:CUR_DATA);END;`,
//                     {
//                         param_userID: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.userId },
//                         action_type: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.action_type },
//                         action: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.action },
//                         action_by: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: action_by },
//                         del_reason: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.delete_reason },
//                         CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
//                     },

//                     {});

//                 const aciveDeleteResult = await commonFunction.getResultSet(result.outBinds.CUR_DATA);

//                 //console.log(req.body.userId, "hhhhhhhhhhh")
//                 if (aciveDeleteResult[0].ERR == 'X') {
//                     res.end(commonFunction.getErrorResponse(aciveDeleteResult));
//                 } else {
//                     socketService.deleteUserLogout(req.body.userId);
//                     res.end(commonFunction.getSuccessResponse(aciveDeleteResult, '', aciveDeleteResult[0].MSG));

//                 }
//             } else {
//                 res.end(commonFunction.getErrorResponse(validation));
//             }
//         }




//     } catch (error) {
//         console.log(error, 'error');
//         res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": error }));
//     }

// }




userCtrl.activeDeleteUser = async (req, res) => {
    let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
    let paredData = JSON.parse(userPerm);
    let parsedModules = JSON.parse(paredData.MODULES);
    let module = parsedModules.filter((item) =>
        item.module_id === 6);
    let action_by = req.payload.USER_ID;
    try {
        if (module[0].EDIT_ACCESS == 0 && req.body.action_type == 'active') {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (module[0].DELETE_ACCESS == 0 && req.body.action_type == 'Delete') {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else {
            let data_obj = [
                { userId: [/^.{1,100}$/, 1, ""] },
                { action_type: [/^.{1,100}$/, 1, ""] },
                { action: [/^.{1,100}$/, 1, ""] }
            ]
            let validation = userCtrl.customValidations(req, res, data_obj);


            if (validation == 0) {
                let param_user_id = parseInt(req.body.userId);
                let param_del_reason = req.body.delete_reason || null;
                const result = await dbCon.query(
                    `SELECT active_delete_user_dummy($1, $2, $3, $4, $5) as result`,
                    [
                        param_user_id,
                        req.body.action_type,
                        req.body.action,
                        action_by,
                        param_del_reason
                    ]
                );
                const responseText = result.rows[0].result;
                let parts = responseText.split(', ');
                let errPart = parts[0].split(':')[1].trim();
                let msgPart = parts[1].split(':')[1].trim();
                let aciveDeleteResult = [{ ERR: errPart, MSG: msgPart }];

                //console.log(req.body.userId, "hhhhhhhhhhh")
                if (aciveDeleteResult[0].ERR == 'X') {
                    res.end(commonFunction.getErrorResponse(aciveDeleteResult));
                } else {
                    socketService.deleteUserLogout(req.body.userId);
                    res.end(commonFunction.getSuccessResponse(aciveDeleteResult, '', aciveDeleteResult[0].MSG));

                }
            } else {
                res.end(commonFunction.getErrorResponse(validation));
            }
        }




    } catch (error) {
        console.log(error, 'error');
        res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": error }));
    }

}


// // used for active delete role
// userCtrl.activeDeleteRole = async (req, res) => {
//     let action_by = req.payload.USER_ID.toString();
//     try {
//         let data_obj = [
//             { role_id: [/^.{1,100}$/, 1, ""] },
//             { action_type: [/^.{1,100}$/, 1, ""] },
//             { action: [/^.{1,100}$/, 1, ""] }
//         ]
//         let validation = userCtrl.customValidations(req, res, data_obj);
//         let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
//         let paredData = JSON.parse(userPerm);
//         let parsedModules = JSON.parse(paredData.MODULES);
//         let module = parsedModules.filter((item) =>
//             item.module_id === 7);
//         if (req.body.action_type == 'active' && module[0].EDIT_ACCESS == 0) {
//             res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have role permissions " }]));
//         } else if (req.body.action_type == 'delete' && module[0].DELETE_ACCESS == 0) {
//             res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have roleEdit permissions" }]));
//         } else if (req.payload.USER_ROLE != req.body.user_role && req.body.user_role == 3) {
//             res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You can not use this role id." }]));
//         }
//         else if (validation == 0) {
//             const result = await dbCon.execute(
//                 `BEGIN ACTIVE_DELETE_ROLE(:param_roleID,:action_type,:action,:action_by,:delete_reason,:CUR_DATA);END;`,
//                 {
//                     param_roleID: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.role_id },
//                     action_type: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.action_type },
//                     action: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.action },
//                     action_by: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: action_by },
//                     delete_reason: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.delete_reason },
//                     CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }

//                 },

//                 {});
//             const aciveDeleteResult = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
//             if (aciveDeleteResult[0].ERR == 'X') {

//                 res.end(commonFunction.getLoginErrRes(aciveDeleteResult, aciveDeleteResult[0].ERR, aciveDeleteResult[0].MSG));
//             } else {
//                 res.end(commonFunction.getSuccessResponse(aciveDeleteResult, '', aciveDeleteResult[0].MSG));
//             }
//         } else {
//             res.end(commonFunction.getErrorResponse(validation));
//         }
//     } catch (error) {
//         console.log(error)
//         res.end(commonFunction.getErrorResponse(error));
//     }
// }






// used for active delete role
userCtrl.activeDeleteRole = async (req, res) => {
    let action_by = req.payload.USER_ID;
    try {
        let data_obj = [
            { role_id: [/^.{1,100}$/, 1, ""] },
            { action_type: [/^.{1,100}$/, 1, ""] },
            { action: [/^.{1,100}$/, 1, ""] }
        ]
        let validation = userCtrl.customValidations(req, res, data_obj);
        let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) =>
            item.module_id === 7);
        if (req.body.action_type == 'active' && module[0].EDIT_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have role permissions " }]));
        } else if (req.body.action_type == 'delete' && module[0].DELETE_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have roleEdit permissions" }]));
        } else if (req.payload.USER_ROLE != req.body.role_id && req.body.role_id == 3) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You can not use this role id." }]));
        }
        else if (validation == 0) {
            let param_role_id = parseInt(req.body.role_id);
            let param_action = parseInt(req.body.action);
            let param_del_reason = req.body.delete_reason || null;
            const result = await dbCon.query(
                `SELECT active_delete_role($1, $2, $3, $4, $5) as result`,
                [
                    param_role_id,
                    req.body.action_type,
                    param_action,
                    action_by,
                    param_del_reason
                ]
            );
            const responseText = result.rows[0].result;
            let parts = responseText.split(', ');
            let errPart = parts[0].split(':')[1].trim();
            let msgPart = parts[1].split(':')[1].trim();
            let aciveDeleteResult = [{ ERR: errPart, MSG: msgPart }];
            if (aciveDeleteResult[0].ERR == 'X') {
                res.end(commonFunction.getLoginErrRes(aciveDeleteResult, aciveDeleteResult[0].ERR, aciveDeleteResult[0].MSG));
            } else {
                res.end(commonFunction.getSuccessResponse(aciveDeleteResult, '', aciveDeleteResult[0].MSG));
            }
        } else {
            res.end(commonFunction.getErrorResponse(validation));
        }
    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }
}
















// used for add update role purpose
// userCtrl.addUpdateRole = async (req, res) => {
//     try {
//         let usr = parseJwt(req.headers.authorization);
//         let created_updateBy = usr.USER_ID;

//         let data_obj = [
//             { role_id: [/^\d{1,15}$/, 0, 1] },
//             { role_name: [/^[a-zA-Z0-9-_](\s?[a-zA-Z0-9-_]){0,50}$/, 1, ""] },
//             { role_desc: [/^(?!\s)((?!\s{2}).)*$/, 0, ""] }
//         ]

//         console.log(req.body, 'body');

//         let validation = userCtrl.customValidationsNew(req, res, data_obj);
//         //let validation = true;
//         let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
//         let paredData = JSON.parse(userPerm);

//         let parsedModules = JSON.parse(paredData.MODULES);
//         let module = parsedModules.filter((item) =>
//             item.module_id === 7);
//         if (!req.body.data.role_id && module[0].CREATE_ACCESS == 0) {
//             res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "you don't have permissions" }));
//         } else if (req.body.data.role_id && module[0].EDIT_ACCESS == 0) {
//             res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "you don't have permissions" }));
//         } else if (req.payload.USER_ROLE != req.body.data.user_role && req.body.data.user_role == 3) { //user_role:= 3 is user role id of superadmin  
//             res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "You can not use this role id." }));
//         }
//         else if (validation == 0) {


//             let role_id = req.body.data.role_id.toString();
//             const result = await dbCon.execute(
//                 `BEGIN ADD_UPDATE_ROLE(:role_id,:role_name,:role_desc,:role_created_by,:role_updated_by,:CUR_DATA);END;`,
//                 {
//                     role_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: role_id },
//                     role_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.data.role_name?.trim() },
//                     role_desc: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.data.role_desc?.trim() },
//                     role_created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: created_updateBy },
//                     role_updated_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: created_updateBy },
//                     CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
//                 },
//                 {});
//             const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
//             if (finalData[0].ERR == 'X') {
//                 res.end(commonFunction.getErrorResponse(finalData, finalData[0].ERR, finalData[0].MSG));
//             } else {
//                 res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
//             }
//         }
//         else {
//             res.end(commonFunction.getErrorResponse(validation));
//         }
//     } catch (error) {
//         console.log(error)
//         res.end(commonFunction.getErrorResponse(error));
//     }
// }








// used for add update role purpose
userCtrl.addUpdateRole = async (req, res) => {
    try {
        let usr = parseJwt(req.headers.authorization);
        let created_updateBy = usr.USER_ID;

        let data_obj = [
            { role_id: [/^\d{1,15}$/, 0, 1] },
            { role_name: [/^[a-zA-Z0-9-_](\s?[a-zA-Z0-9-_]){0,50}$/, 1, ""] },
            { role_desc: [/^(?!\s)((?!\s{2}).)*$/, 0, ""] }
        ]

        let validation = userCtrl.customValidationsNew(req, res, data_obj);
        //let validation = true;
        let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);

        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) =>
            item.module_id === 7);
        if (!req.body.data.role_id && module[0].CREATE_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "you don't have permissions" }));
        } else if (req.body.data.role_id && module[0].EDIT_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "you don't have permissions" }));
        } else if (req.payload.USER_ROLE != req.body.data.user_role && req.body.data.user_role == 3) { //user_role:= 3 is user role id of superadmin  
            res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "You can not use this role id." }));
        }
        else if (validation == 0) {
            let param_roleid = req.body.data.role_id ? parseInt(req.body.data.role_id) : 0;
            const result = await dbCon.query(
                `SELECT add_update_role_fun($1, $2, $3, $4, $5) as result`,
                [
                    param_roleid,
                    req.body.data.role_name?.trim(),
                    req.body.data.role_desc?.trim(),
                    created_updateBy,
                    created_updateBy
                ]
            );
            const responseText = result.rows[0].result;
            let parts = responseText.split(', ');
            let errPart = parts[0].split(':')[1].trim();
            let msgPart = parts[1].split(':')[1].trim();
            let finalData = [{ ERR: errPart, MSG: msgPart }];

            if (finalData[0].ERR == 'X') {
                res.end(commonFunction.getErrorResponse(finalData, finalData[0].ERR, finalData[0].MSG));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
            }
        }
        else {
            res.end(commonFunction.getErrorResponse(validation));
        }
    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }
}

// JS compatible version
function transformDBResult(rows, numericFields) {
    numericFields = numericFields || [];
    return rows.map(row => {
        const transformed = {};
        for (const key in row) {
            const upperKey = key.toUpperCase();
            let value = row[key];

            if (numericFields.includes(upperKey)) {
                value = value != null ? Number(value) : null;
            }

            transformed[upperKey] = value;
        }
        return transformed;
    });
}

// used for get circle list 
userCtrl.getCircleList = async (req, res) => {
    try {
        if (!req.query.zone_id) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "zone id is required" }]));
        } else {
            const sql = 'SELECT * FROM get_circle_list($1)';
            const result = await dbCon.query(sql, [req.query.zone_id]);
            //let finalData1 = keysToUpperCase(result?.rows);

            const finalData = transformDBResult(result?.rows, ['ZONE_ID', 'CIRCLE_ID']);



            // const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
            res.end(commonFunction.getSuccessResponse(finalData, '', 'Circle List Fetch Successfully'));
        }


    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
}




// used for role list
userCtrl.getRoleForDropdown = async (req, res) => {
    try {
        // const result = await dbCon.execute(
        //     `BEGIN GET_ROLE_FOR_DROPDOWN(:CUR_DATA);END;`,
        //     {
        //         CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
        //     },
        //     {});
        // const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
        const sql = 'SELECT * FROM get_role_for_dropdown()';
        const result = await dbCon.query(sql);
        const finalData = keysToUpperCase(result?.rows);

        // Agar rows empty hai, custom error
        if (!finalData || finalData.length === 0) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: 'X', MSG: 'No role details found' }
                ])
            );
        }

        // Success response
        res.end(commonFunction.getSuccessResponse(finalData, '', 'Role List Fetch Successfully'));
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }

}

// used for city list based on zone and city
userCtrl.getCityList = async (req, res) => {
    try {
        if (!req.query.zone_id) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "zone  id required." }]));
        } else if (!req.query.circle_id) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "circle  id required." }]));
        } else {
            const result = await dbCon.execute(
                `BEGIN GET_CITY_LIST(:zone_id,:circle_id,:CUR_DATA);END;`,
                {
                    zone_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.query.zone_id },
                    circle_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.query.circle_id },
                    CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

                },

                {});
            const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
            if (finalData[0].ERR == 'X') {

                res.end(commonFunction.getErrorResponse(finalData));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, '', 'Circle List Fetch Successfully'));
            }
        }


    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }


}


// used for add update user backup
userCtrl.addUpdateUserBackup = async (req, res) => {
    try {
        let typeFlag = 0;
        if (req.body.user_id != '' && req.body.user_id != null) {
            let prevTypeValue = req.body.prevType.toString();
            let currTypeValue = req.body.type.toString();
            if (prevTypeValue != currTypeValue) { //user for type change
                typeFlag = 1;
            }
        }

        const firstName = req.body.first_name;
        if (firstName?.trim() === '') {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "First Name can not be null or empty. " }));
        }
        // return;
        let data_obj = [
            { user_id: [/^.{1,100}$/, 0, ''] },
            { user_name: [/^[a-z0-9_-]{2,50}$/, 1, ""] },
            { first_name: [/^[a-zA-Z ]{0,50}$/, 1, ""] },
            { last_name: [/^[a-zA-Z ]{0,50}$/, 0, ""] },
            { user_email: [emailRegex, 1, ""] },
            { user_contact: [/^((\\+91-?)|0)?[0-9]{10}$/, 1, ""] },
            { user_role: [/^\d+$/, 1, 1] },
            { zone: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { circle: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { type: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { ssa: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { prevType: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 0, ""] },

        ]

        let validation = userCtrl.customValidations(req, res, data_obj);
        let email = req.body.user_email.toLowerCase();
        let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) =>
            item.module_id === 6);
        if (!req.body.user_id && module[0].CREATE_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (req.body.user_id && module[0].EDIT_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (req.payload.USER_ROLE != req.body.user_role && req.body.user_role == 3) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You can not use this role id." }]));
        }
        else {
            if (validation == 0) {
                let randomPswd = generateRandomPswd();
                // let hashedPswd = bcrypt.hashSync(randomPswd, 8);
                const result = await dbCon.execute(
                    `BEGIN ADD_UPDATE_USER(:user_id,:first_name,:last_name,:user_pswd,:user_name,:user_email,:user_contact,:user_role,:user_created_by,:user_updated_by,:CUR_DATA);END;`,
                    {
                        user_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_id },
                        user_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_name?.trim() },
                        first_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.first_name?.trim() },
                        last_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.last_name?.trim() },
                        user_pswd: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: randomPswd },
                        user_email: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: email?.trim() },
                        user_contact: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_contact?.trim() },
                        user_role: { dir: oracledb.BIND_IN, val: req.body.user_role },
                        // user_type: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_type },
                        user_created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: req.payload.USER_ID },
                        user_updated_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: req.payload.USER_ID },
                        CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

                    },

                    {});
                const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);

                if (finalData[0].ERR == 'X') {
                    res.end(commonFunction.getErrorResponse(finalData));
                } else {
                    await addUpdateUserCircle(finalData[0].USERID, req.body.zone, req.body.circle, req.body.ssa);
                    await updateUserType(finalData[0].USERID, req.body.type, req.payload.USER_ID, typeFlag);
                    if (!req.body.user_id) {
                        let obj = {
                            html: userCtrl.sendEmailTempUserPass(req.body.user_name, randomPswd),
                            subject: "Welcome To EDGE MIS"
                        };
                        let x = mail.sendEmail(req.body.user_email, obj).then(response =>
                            response.msg).catch(error =>
                                res.status(500).send(error.message)
                            );
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    } else {
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    }


                }
            } else {
                res.end(commonFunction.getErrorResponse(validation));
            }
        }

    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
}




// USE FOR LOGS 
userCtrl.addUpdateUser_old = async (req, res) => {
    try {
        let typeFlag = 0;


        if (req.body.user_id != '' && req.body.user_id != null) {
            let prevTypeValue = req.body.prevType.toString();
            let currTypeValue = req.body.type.toString();
            if (prevTypeValue != currTypeValue) { //user for type change
                typeFlag = 1;
            }
        }

        const firstName = req.body.first_name;
        if (firstName?.trim() === '') {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "First Name can not be null or empty. " }));
        }


        // return;
        let data_obj = [
            { user_id: [/^.{1,100}$/, 0, ''] },
            { user_name: [/^[a-z0-9_-]{2,50}$/, 1, ""] },
            { first_name: [/^[a-zA-Z ]{0,50}$/, 1, ""] },
            { last_name: [/^[a-zA-Z ]{0,50}$/, 0, ""] },
            { user_email: [emailRegex, 1, ""] },
            { user_contact: [/^((\\+91-?)|0)?[0-9]{10}$/, 1, ""] },
            { user_role: [/^\d+$/, 1, 1] },
            { zone: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { circle: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { type: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { ssa: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { prevType: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 0, ""] },

        ]



        let validation = userCtrl.customValidations(req, res, data_obj);
        let email = req.body.user_email.toLowerCase();
        let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);

        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) =>
            item.module_id === 6);
        if (!req.body.user_id && module[0].CREATE_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (req.body.user_id && module[0].EDIT_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (req.payload.USER_ROLE != req.body.user_role && req.body.user_role == 3) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You can not use this role id." }]));
        }

        else {
            if (validation == 0) {
                let randomPswd = generateRandomPswd();
                // let hashedPswd = bcrypt.hashSync(randomPswd, 8);
                const result = await dbCon.execute(
                    `BEGIN ADD_UPDATE_USER(:user_id,:first_name,:last_name,:user_pswd,:user_name,:user_email,:user_contact,:user_role,:user_created_by,:user_updated_by,:PARAM_ZONEID,:circle_id,:ssa_id,:type_id,:typeFlag,:CUR_DATA);END;`,
                    {
                        user_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_id },
                        user_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_name?.trim() },
                        first_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.first_name?.trim() },
                        last_name: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.last_name?.trim() },
                        user_pswd: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: randomPswd },
                        user_email: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: email?.trim() },
                        user_contact: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_contact?.trim() },
                        user_role: { dir: oracledb.BIND_IN, val: req.body.user_role },
                        // user_type: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.user_type },
                        user_created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: req.payload.USER_ID },
                        user_updated_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: req.payload.USER_ID },
                        // USE FOR ZONE CIRCLE DATA
                        PARAM_ZONEID: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.zone },
                        circle_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.circle },
                        ssa_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.ssa },
                        // USE FOR TYPE 
                        type_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.body.type },
                        typeFlag: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: typeFlag },
                        // created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: userId },

                        CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

                    },

                    {});
                const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);

                if (finalData[0].ERR == 'X') {
                    res.end(commonFunction.getErrorResponse(finalData));
                } else {
                    // await addUpdateUserCircle(finalData[0].USERID, req.body.zone, req.body.circle, req.body.ssa);
                    // await updateUserType(finalData[0].USERID, req.body.type, req.payload.USER_ID, typeFlag);
                    if (!req.body.user_id) {
                        let obj = {
                            html: userCtrl.sendEmailTempUserPass(req.body.user_name, randomPswd),
                            subject: "Welcome To EDGE MIS"
                        };
                        let x = mail.sendEmail(req.body.user_email, obj).then(response =>
                            response.msg).catch(error =>
                                res.status(500).send(error.message)
                            );
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    } else {
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    }


                }
            } else {
                res.end(commonFunction.getErrorResponse(validation));
            }
        }

    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
}





userCtrl.addUpdateUser_0909 = async (req, res) => {
    try {



        let userData = CryptoJS.AES.decrypt(req.body.data, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let parseUserData = JSON.parse(userData);


        let typeFlag = 0;

        const sequence = updateDataObject(parseUserData);

        let usr = parseJwt(req.headers.authorization);
        let created_updateBy = usr.USER_ID;

        if (parseUserData.user_id != '' && parseUserData.user_id != null) {
            let prevTypeValue = parseUserData.prevType.toString();
            let currTypeValue = parseUserData.type.toString();
            if (prevTypeValue != currTypeValue) { //user for type change
                typeFlag = 1;
            }
        }

        const firstName = parseUserData.first_name;
        if (firstName?.trim() === '') {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "First Name can not be null or empty. " }));
        }

        let data_obj = [
            { user_id: [/^.{1,100}$/, 0, ''] },
            { user_name: [/^[a-z0-9_-]{2,50}$/, 1, ""] },
            { first_name: [/^[a-zA-Z ]{0,50}$/, 1, ""] },
            { last_name: [/^[a-zA-Z ]{0,50}$/, 0, ""] },
            { user_email: [emailRegex, 1, ""] },
            { user_contact: [/^((\\+91-?)|0)?[0-9]{10}$/, 1, ""] },
            { user_role: [/^\d+$/, 1, 1] },
            { zone: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { circle: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { type: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { ssa: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 1, ""] },
            { prevType: [/^(?:-1|[0-9]+([0-9]+)?(,[0-9]+([0-9]+)?)*)$/, 0, ""] },

        ]


        let validation = userCtrl.customValidationsEncryptDecryption(parseUserData, res, data_obj);
        let email = parseUserData.user_email.toLowerCase();
        let userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) =>
            item.module_id === 6);
        if (!parseUserData.user_id && module[0].CREATE_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (parseUserData.user_id && module[0].EDIT_ACCESS == 0) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "you don't have permissions" }]));
        } else if (req.payload.USER_ROLE != parseUserData.user_role && parseUserData.user_role == 3) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You can not use this role id." }]));
        }

        else {
            if (validation == 0) {
                let randomPswd = generateRandomPswd();


                const params = [
                    parseUserData.user_id,
                    parseUserData.user_name?.trim(),
                    parseUserData.first_name?.trim(),
                    parseUserData.last_name?.trim(),
                    randomPswd,
                    email?.trim(),
                    parseUserData.user_contact?.trim(),
                    parseUserData.user_role,
                    created_updateBy,
                    created_updateBy,
                    sequence.zone,
                    sequence.circle,
                    sequence.ssa,
                    sequence.type,
                    sequence.typeFlag
                ];

                const sql = `SELECT * FROM public.add_update_user($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`;
                const result = await dbCon.query(sql, params);

                const data = result?.rows;
                const finalData = [data];






                if (finalData[0].ERR == 'X') {
                    res.end(commonFunction.getErrorResponse(finalData));
                } else {
                    // await addUpdateUserCircle(finalData[0].USERID, req.body.zone, req.body.circle, req.body.ssa);
                    // await updateUserType(finalData[0].USERID, req.body.type, req.payload.USER_ID, typeFlag);
                    if (!parseUserData.user_id) {
                        let obj = {
                            html: userCtrl.sendEmailTempUserPass(parseUserData.user_name, randomPswd),
                            subject: "Welcome To EDGE MIS"
                        };
                        let x = mail.sendEmail(parseUserData.user_email, obj).then(response =>
                            response.msg).catch((error) => {
                                res.status(500).send(error.message)

                            }

                            );
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    } else {
                        res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
                    }


                }
            } else {
                res.end(commonFunction.getErrorResponse(validation));
            }
        }

    } catch (error) {
        //console.log(error)
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
}

userCtrl.addUpdateUser = async (req, res) => {
    try {
        // 1️⃣ Decrypt incoming data
        let userDataEncrypted = req.body.data;
        let decryptedData = CryptoJS.AES.decrypt(userDataEncrypted, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let parseUserData = JSON.parse(decryptedData);
        const sequence = updateDataObject(parseUserData);
        let usr = parseJwt(req.headers.authorization);
        let created_updateBy = usr.USER_ID;


        let typeFlag = 0;
        if (parseUserData.user_id && parseUserData.prevType) {
            typeFlag = parseUserData.prevType.toString() !== parseUserData.type.toString() ? 1 : 0;
        }

        const firstName = parseUserData.first_name;
        if (!firstName?.trim()) {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "First Name cannot be empty." }));
        }

        // 2️⃣ Validation regex (same as before)
        let data_obj = [
            { user_id: [/^.{1,100}$/, 0, ''] },
            { user_name: [/^[a-z0-9_-]{2,50}$/, 1, ""] },
            { first_name: [/^[a-zA-Z ]{0,50}$/, 1, ""] },
            { last_name: [/^[a-zA-Z ]{0,50}$/, 0, ""] },
            { user_email: [emailRegex, 1, ""] },
            { user_contact: [/^((\\+91-?)|0)?[0-9]{10}$/, 1, ""] },
            { user_role: [/^\d+$/, 1, 1] },
            { zone: [/^(?:-1|[0-9]+(,[0-9]+)*)$/, 1, ""] },
            { circle: [/^(?:-1|[0-9]+(,[0-9]+)*)$/, 1, ""] },
            { type: [/^(?:-1|[0-9]+(,[0-9]+)*)$/, 1, ""] },
            { ssa: [/^(?:-1|[0-9]+(,[0-9]+)*)$/, 1, ""] },
            { prevType: [/^(?:-1|[0-9]+(,[0-9]+)*)$/, 0, ""] },
        ];

        let validation = userCtrl.customValidationsEncryptDecryption(parseUserData, res, data_obj);
        if (validation !== 0) return res.end(commonFunction.getErrorResponse(validation));

        let randomPswd = generateRandomPswd();

        // 3️⃣ Prepare parameters with proper type casting
        const params = [
            parseUserData.user_id ? parseUserData.user_id.toString() : null, // p_userid
            parseUserData.first_name?.trim(),
            parseUserData.last_name?.trim(),
            randomPswd, // send plaintext, hash in function
            parseUserData.user_name?.trim(),
            parseUserData.user_email?.trim(),
            parseUserData.user_contact?.trim(),
            parseUserData.user_role?.toString(),
            created_updateBy.toString(),
            created_updateBy.toString(),
            sequence.zone,
            sequence.circle,
            sequence.ssa,
            sequence.type,
            typeFlag
        ];

        // 4️⃣ Call PostgreSQL function safely
        const sql = `SELECT * FROM public.add_update_user(
            $1::varchar,$2::varchar,$3::varchar,$4::varchar,$5::varchar,
            $6::varchar,$7::varchar,$8::varchar,$9::varchar,$10::varchar,
            $11::varchar,$12::varchar,$13::varchar,$14::varchar,$15::integer
        )`;

        const result = await dbCon.query(sql, params);
        const finalData = keysToUpperCase(result?.rows);




        if (finalData[0].ERR == 'X') {
            res.end(commonFunction.getErrorResponse(finalData));
        } else {
            // await addUpdateUserCircle(finalData[0].USERID, req.body.zone, req.body.circle, req.body.ssa);
            // await updateUserType(finalData[0].USERID, req.body.type, req.payload.USER_ID, typeFlag);
            if (!parseUserData.user_id) {
                let obj = {
                    html: userCtrl.sendEmailTempUserPass(parseUserData.user_name, randomPswd),
                    subject: "Welcome To EDGE MIS"
                };
                let x = mail.sendEmail(parseUserData.user_email, obj).then(response =>
                    response.msg).catch((error) => {
                        res.status(500).send(error.message)

                    }

                    );
                res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
            }


        }


    } catch (error) {
        console.error(error);
        return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": error.toString() }));
    }
};





function parseJwt(token) {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
}


// function used for update invalid pswd count
async function updateInvalidPswdCount(user_id, pswd_count) {
    const result = await dbCon.execute(
        `BEGIN add_update_invalid_psw_count(:user_id,:z,:CUR_DATA);END;`,
        {
            user_id: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: user_id },
            z: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: pswd_count },
            CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

        },

        {});
    const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
}

// function used for update pswd for history table
async function updatePswdLog(user_id, pswd, userId) {

    const result = await dbCon.query(
        `SELECT add_user_pswd_log($1, $2,$3)`,
        [user_id, pswd, userId]
    );

    const finalData = result.rows;


}

// function used for update  user type
async function updateUserType(user_id, type_id, userId, typeFlag) {

    const result = await dbCon.execute(
        `BEGIN ADD_USER_TYPE(:user_id,:type_id,:typeFlag,:created_by,:CUR_DATA);END;`,
        {
            user_id: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: user_id },
            type_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: type_id },
            typeFlag: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: typeFlag },
            created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: userId },
            CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
        },
        {});
    const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
}

// function used for add update user circle
async function addUpdateUserCircle(user_id, zone_id, circle_id, ssa_id) {

    //try {
    const result = await dbCon.execute(
        `BEGIN ADD_USER_ZONE_CIRCLE(:user_id,:zone_id,:circle_id,:ssa_id,:CUR_DATA);END;`,
        {
            user_id: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: user_id },
            zone_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: zone_id },
            circle_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: circle_id },
            ssa_id: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: ssa_id },
            CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

        },

        {});

    const circleData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);


}
userCtrl.sendEmailTempUserPass = (username, password) => {
    try {
        return `<html xmlns="http://www.w3.org/1999/xhtml">
        <head>
            <meta http-equiv="content-type" content="text/html; charset=utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0;">
            <meta name="format-detection" content="telephone=no"/>
            <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
        
            <!-- Responsive Mobile-First Email Template by Konstantin Savchenko, 2015.
            https://github.com/konsav/email-templates/  -->
        
            <style>
        /* Reset styles */ 
        body { margin: 0; padding: 0; min-width: 100%; width: 100% !important; height: 100% !important;}
        body, table, td, div, p, a { -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-collapse: collapse !important; border-spacing: 0; }
        img { border: 0; line-height: 100%; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
        #outlook a { padding: 0; }
        .ReadMsgBody { width: 100%; } .ExternalClass { width: 100%; }
        .ExternalClass, .ExternalClass p, .ExternalClass span, .ExternalClass font, .ExternalClass td, .ExternalClass div { line-height: 100%; }
        
        /* Rounded corners for advanced mail clients only */ 
        @media all and (min-width: 560px) {
            .container { border-radius: 8px; -webkit-border-radius: 8px; -moz-border-radius: 8px; -khtml-border-radius: 8px;}
        }
        @media all and (max-width: 768px) {
            .mb_responsive td{
                display: block;
                width: 100%!important;
                padding:30px 0px 0px!important;
            }   
            .mb_responsive td p{
                display: block!important;
                padding: 0px 20px;
            }
            .mb_responsive td span{
                padding: 0px 20px;
                margin-bottom: 8px!important;
                display: block;
            }
            .mb_responsive td p span{
                padding-left: 0px!important;
            }
            .mb_responsive td .box-sction{
                margin: 20px 20px!important;
            }
            .mb_responsive td .box-sction p {
               padding: 0px 10px;
            }
            .container {
                padding: 0 50px;
            }
        }
        
        /* Set color for auto links (addresses, dates, etc.) */ 
        a, a:hover {
            color: #127DB3;
        }
            </style>
        
            <!-- MESSAGE SUBJECT -->
            <title>Get this responsive email template</title>
        
        </head>
        
        <!-- BODY -->
        <!-- Set message background color (twice) and text color (twice) -->
        <body topmargin="0" rightmargin="0" bottommargin="0" leftmargin="0" marginwidth="0" marginheight="0" width="100%" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%; height: 100%; -webkit-font-smoothing: antialiased; text-size-adjust: 100%; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; line-height: 100%;background-color: #FAFAFA;color: #000000;"bgcolor="#FAFAFA" text="#000000">
        
            <!-- SECTION / BACKGROUND -->
            <!-- Set message background color one again -->
            <table width="100%" align="center" border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0; width: 100%;" class="background"><tr><td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;" bgcolor="#FAFAFA">
        
                <!-- WRAPPER -->
                <!-- Set wrapper width (twice) -->
                <table border="0" cellpadding="0" cellspacing="0" align="center" width="860" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit; max-width: 860px;" class="wrapper">
        
                    <tr>
                        <td align="center" valign="top" style="border-collapse: collapse; border-spacing: 0; margin: 0;padding: 0;padding-top:20px; padding-bottom: 20px;">                                 
                            <img border="0" vspace="0" hspace="0" src="https://i.ibb.co/XLXRCy6/logo.png"  width="100"  alt="Logo" title="Logo" 
                            style="color: #000000;font-size: 10px; margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; max-width:100px;width:100px;" />                            
                        </td>
                    </tr>
        
                </table>
        
                <table border="0" cellpadding="0" cellspacing="0" align="center"
                    bgcolor="#FFFFFF" width="860" style="border-collapse: collapse; border-spacing: 0; padding: 0; width: inherit;
                    max-width: 860px; width: 100%; border: 1px solid #D9C9FF;" class="container">
        
                    <tr class="mb_responsive">
                        <td align="center" valign="middle" style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;  line-height: 130%;  padding-left: 6.25%; padding-top: 40px; text-align: left; width: 60%;" class="header">
                                <p style="color: #4a7d93;font-family: 'Poppins', sans-serif;font-size: 25px;font-weight: 600; margin: 0px;">Dear User !</p>
                                <span style="color: #000000;font-family: 'Poppins', sans-serif;font-size: 16px; margin: 0px; margin-top: 18px;font-weight: 600;display: block;">Your Username and Password</span>
                                <div class="box-sction" style="box-shadow: 0px 12px 24px #4a7d93;background-color: transparent;padding: 2px 10px;
                                border-radius: 10px;margin: 17px 0px 0px;width: auto;max-width: 86%;">
                                    <p style="font-family: 'Poppins', sans-serif;color: #000000;font-weight: 500;font-size: .90rem;word-break: break-word;display: flex;margin-bottom: 5px;"><span style="color: #4a7d93;min-width: 80px;padding-right: 12px;">Username: </span> ${username}</p>
                                    <p style="font-family: 'Poppins', sans-serif;color: #000000;font-weight: 500;font-size: .90rem;word-break: break-word;display: flex;margin-top: 5px;"><span style="color: #4a7d93;min-width: 80px;padding-right: 12px;">Password:</span> ${password}</p>                           
                                    <p style="font-family: 'Poppins', sans-serif;color: #000000;font-weight: 500;font-size: .90rem;word-break: break-word;display: flex;margin-top: 0px;margin-bottom: 5px;"><span style="color: #4a7d93;min-width: 80px;padding-right: 12px;">URL:</span> <a href="http://192.168.100.75:4075">http://192.168.100.75:4075</a></p>
                                </div>                      
                        </td>
        
                        <td style="border-collapse: collapse; border-spacing: 0; margin: 0; padding: 0;  line-height: 130%; padding-right: 6.25%; padding-top: 25px;text-align: right;  width: 40%" class="header">
                            <img width="310" border="0" vspace="0" hspace="0" style="margin: 0; padding: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; border: none; width:100%" src="https://i.ibb.co/4pwqSfm/emial-otp.png" />
                        </td>
                    </tr>                
        
                    <tr>
                        <td align="center" valign="middle" style="padding-left: 6.25%; text-align: left; padding-bottom: 40px;">
                            <p style="display: block;margin-top: 30px;font-family: 'Poppins', sans-serif;display: flex;align-items: center;"><img style="margin-right: 10px;" width="40" src="https://i.ibb.co/LpjwgtW/email-hand.png"><span style="color:#4a7d93;font-size: 1rem;">Thank you!<br/><b style="color: #022640;margin-top: 8px;display: block;">EEPL Team</b></span></p>
                            <img src="https://i.ibb.co/YNrmRDt/echelon-logo.png" width="110">
                        </td>
                    </tr>
        
                </table>
        
        </td></tr></table>
        
        </body>
        </html>`

    } catch {
        return `Email :${username} , Password:${password}`
    }
}


// used for get user list
userCtrl.getUserList = async (req, res) => {
    try {

        const data = req.query;
        const sortType = data.ordering ? data.ordering.replace('-', '') : '';
        const searchBy = data.search ? data.search.replace(/\\/g, "\\\\").replace(/\"/g, '\\"').replace(/\%/g, '\\%') : '';
        const sortBy = data.ordering && data.ordering.indexOf('-') == 0 ? 'DESC' : 'ASC';
        if (!data.page) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "page is required filed" }]));
        } else if (!data.size) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "size is required filed" }]));
        } else {
            // const result = await dbCon.execute(
            //     `BEGIN get_user_list_new(:param_page,:param_size,:param_searchBy,:param_sortType,:param_sortBy,:P_CURSOR,:Q_CURSOR);END;`,
            //     {
            //         param_page: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: data.page },
            //         param_size: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: data.size },
            //         param_searchBy: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: searchBy },
            //         param_sortType: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: sortType },
            //         param_sortBy: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: sortBy },
            //         P_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            //         Q_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
            //     },
            //     {});
            //const finalData = await commonFunction.getResultSet(result.outBinds.P_CURSOR);
            //const finalDatacount = await commonFunction.getResultSet(result.outBinds.Q_CURSOR);

            const params = [data.page, data.size, searchBy, sortType, sortBy];
            const sql = `SELECT * FROM public.get_user_list_new($1,$2,$3,$4,$5)`;
            const result = await dbCon.query(sql, params);
            const resultData = result?.rows;



            const upperCaseData = resultData.map(row => {
                const newObj = {};
                for (const key in row) {
                    newObj[key.toUpperCase()] = row[key];
                }
                return newObj;
            });



            // Optional: type fix
            const formattedData = upperCaseData.map(item => ({
                RN: Number(item.RN),
                USER_ID: Number(item.USER_ID),
                USER_NAME: item.USER_NAME,
                FULL_NAME: item.FULL_NAME,
                FIRST_NAME: item.FIRST_NAME,
                LAST_NAME: item.LAST_NAME,
                USER_EMAIL: item.USER_EMAIL,
                USER_CONTACT: item.USER_CONTACT,
                USER_ROLE: item.USER_ROLE,
                ROLE_NAME: item.ROLE_NAME,
                TYPE_ID: item.TYPE_ID,
                TYPE_NAMES: item.TYPE_NAMES,
                ZONE_ID: item.ZONE_ID,
                ZONE_NAMES: item.ZONE_NAMES,
                CIRCLE_ID: item.CIRCLE_ID,
                CIRCLE_NAMES: item.CIRCLE_NAMES,
                SSA_ID: item.SSA_ID,
                SC_DESC: item.SC_DESC,
                CREATED_BY: item.CREATED_BY,
                UPDATED_BY: item.UPDATED_BY,
                USER_DELETE: Number(item.USER_DELETE),
                USER_ACTIVE: Number(item.USER_ACTIVE),
                TOTAL_COUNT: Number(item.TOTAL_COUNT)
            }));

            // Extract count separately
            const finalData = formattedData.map(({ TOTAL_COUNT, ...rest }) => rest);
            const finalDatacount = [{ COUNT: Number(formattedData[0]?.TOTAL_COUNT || 0) }]
            if (finalData) {
                res.end(commonFunction.getSuccessResponse([finalData, finalDatacount], '', ''));
            } else {
                res.end(commonFunction.getErrorResponse(finalData.err));
            }
        }


    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }

}


// used for get user profile details 
userCtrl.getUserProfileDetails = async (req, res) => {
    try {
        const userId = req.payload.USER_ID;

        if (!userId) {
            return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "User Id is required." }]));
        }

        // PostgreSQL query: call the function directly
        const query = `SELECT * FROM get_user_profile_details($1);`;

        // Execute query using your Postgres client (assuming 'dbCon' is a pg Pool/Client)
        const result = await dbCon.query(query, [userId]);
        const rows = result.rows;
        // const finalData = result.rows; // PostgreSQL returns array of objects

        // Convert all keys to uppercase
        const finalData = rows.map(row => {
            const newRow = {};
            Object.keys(row).forEach(key => {
                newRow[key.toUpperCase()] = row[key];
            });
            return newRow;
        });
        res.end(commonFunction.getSuccessResponse(finalData, '', 'User profile details fetched successfully'));
    } catch (error) {
        console.error(error);
        res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": error.message }]));
    }
};


userCtrl.refreshToken = async (req, res) => {
    try {
        const data = req.query;
        let tokenExpiryTime = req.payload.exp;
        let oldDate = new Date(0).setUTCSeconds(tokenExpiryTime);
        if (data.key === 'event') {
            if ((oldDate - new Date().getTime()) / 1000 <= 480) {
                let option = [{
                    USER_ID: req.payload.USER_ID,
                    USER_NAME: req.payload.USER_NAME,
                    USER_EMAIL: req.payload.USER_EMAIL,
                    USER_ROLE: req.payload.USER_ROLE,
                }]
                let token = auth.generateToken(option, req.headers.session);
                res.end(JSON.stringify({ "err": '', token: token }));
            } else {
                res.end(JSON.stringify({ "err": 'X', msg: "Current token is still active. New token cant be generated now." }));
            }
        } else {
            if ((oldDate - new Date().getTime()) / 1000 <= 120) {
                let option = [{
                    USER_ID: req.payload.USER_ID,
                    USER_NAME: req.payload.USER_NAME,
                    USER_EMAIL: req.payload.USER_EMAIL,
                    USER_ROLE: req.payload.USER_ROLE,
                }]
                let token = auth.generateToken(option, req.headers.session);
                res.end(JSON.stringify({ "err": '', token: token }));
            } else {
                res.end(JSON.stringify({ "err": 'X', msg: "Current token is still active. New token cant be generated now." }));
            }
        }

    } catch (error) {
        console.log(error);
        res.end(JSON.stringify({ "err": 'X', "msg": "contact Developer" + error }));
    }

}


userCtrl.changePassword = async (req, res) => {
    try {
        let userId = req.body.user_id.toString();
        let userId1 = req.payload.USER_ID;
        let { newPassword, currentPassword } = req.body;
        let currentPswd = CryptoJS.AES.decrypt(currentPassword, sceretEncrypt_Decryptkey.encrypt_decryptKey);
        currentPassword = currentPswd.toString(CryptoJS.enc.Utf8);
        let newPswd = CryptoJS.AES.decrypt(newPassword, sceretEncrypt_Decryptkey.encrypt_decryptKey);
        newPassword = newPswd.toString(CryptoJS.enc.Utf8);
        const logresult = await dbCon.execute(
            `BEGIN get_user_pswd_log(:user_id,:user_pswd,:CUR_DATA);END;`,
            {
                user_id: { dir: oracledb.BIND_IN, val: userId },
                user_pswd: { dir: oracledb.BIND_IN, val: newPassword },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
            },
            {});
        const logData = await commonFunction.getResultSet(logresult.outBinds.CUR_DATA);
        if (logData[0]?.ERR === 'X') {
            res.end(commonFunction.getLoginErrRes(logData, logData[0].ERR, logData[0].MSG));
        }
        else {
            const result = await dbCon.execute(
                `BEGIN CHANGE_PASSWORD(:P_OLD_PASSWORD,:P_NEW_PASSWORD,:P_USER_ID,:param_created_by,:Q_CURSOR); END;`,
                {
                    P_OLD_PASSWORD: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: currentPassword },
                    P_NEW_PASSWORD: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: newPassword },
                    P_USER_ID: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: userId1 },
                    param_created_by: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: userId1 },
                    Q_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
                }, {});

            const finalData = await commonFunction.getResultSet(result.outBinds.Q_CURSOR);
            if (finalData[0].ERR == 'X') {
                res.end(commonFunction.getErrorResponse(finalData, finalData[0].ERR, finalData[0].MSG));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, '', ''));
            }
        }


    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }
}
// used for get SSA list 
userCtrl.getSSAList = async (req, res) => {

    try {

        const sql = 'SELECT * FROM get_circle_ssa_list($1,$2)';
        const result = await dbCon.query(sql, [req.query.zone_id, req.query.circle_id]);
        const finalData = keysToUpperCase(result?.rows);



        // Agar rows empty hai, custom error
        if (!finalData || finalData.length === 0) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: 'X', MSG: 'No role details found' }
                ])
            );
        }

        // Success response
        //res.end(commonFunction.getSuccessResponse(finalData, '', 'Role List Fetch Successfully'));

        //const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
        res.end(commonFunction.getSuccessResponse(finalData, '', 'SSA List Fetch Successfully'));

    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }


}



userCtrl.fetchLoginFlag = async (req, res) => {
    try {
        // Wait for dbCon to be assigned


        const params = [
            req.query.USER_NAME,
            null,
            null,
            0
        ];

        //DB code if validation passes
        const sql = `SELECT * FROM public.get_update_login_flag($1,$2,$3,$4)`;
        const result = await dbCon.query(sql, params);
        const finalData = result?.rows;


        // Send response using commonFunction
        res.end(commonFunction.getSuccessResponse(finalData, '', 'Login flag Fetch Successfully'));

    } catch (error) {
        // Roll back transaction on error
        if (dbCon) {
            await dbCon.query('ROLLBACK');
        }
        console.error('Error in fetchLoginFlag:', error.stack);
        res.status(500).json({ error: 'Internal server error', message: error.message });
    }
    // Note: No client.release() since dbCon is reused
};









userCtrl.update_loginFlag = async (req, res) => {
    try {
        const result = await dbCon.execute(
            `BEGIN GET_UPDATE_LOGIN_FLAG(:P_USERNAME,:P_USERID,:P_LOGIN_FLAG,:P_PROC_FLAG,:CUR_DATA);END;`,
            {
                P_USERNAME: { dir: oracledb.BIND_IN, val: '' },
                P_USERID: { dir: oracledb.BIND_IN, val: req.body.USERID },
                P_LOGIN_FLAG: { dir: oracledb.BIND_IN, val: req.body.LOGIN_FLAG },
                P_PROC_FLAG: { dir: oracledb.BIND_IN, val: req.body.PROC_STATUS },
                //PARAM_CIRCLEID: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: req.query.circle_id },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },

            },
            {});

        const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
        if (flag == 1)
            res.end(commonFunction.getSuccessResponse(finalData, '', 'Login flag Fetch Successfully'));

    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }


}



function normalizeKeys(obj) {
    return Object.keys(obj).reduce((acc, key) => {
        acc[key.toUpperCase()] = obj[key];
        return acc;
    }, {});
}

function updateValues(obj) {
    for (let key in obj) {
        if (obj[key] === '-1') {
            obj[key] = 'All';
        }
    }
    return obj;
}

function trimObject(obj) {
    const trimmedObj = {};
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            const trimmedKey = key.trim();
            const trimmedValue = typeof obj[key] === 'string' ? obj[key].trim() : obj[key];
            trimmedObj[trimmedKey] = trimmedValue;
        }
    }
    return trimmedObj;
}


function transformKeys(obj, mapping) {
    const newObj = {};
    for (const key in obj) {
        if (mapping.hasOwnProperty(key)) {
            newObj[mapping[key]] = obj[key];
        } else {
            newObj[key] = obj[key];
        }
    }
    return newObj;
}


// Function to find common keys and compare their values
function compareCommonKeysAndValues(changedData, prevData) {
    //const normalizedchangedData = normalizeKeys(changedData);
    //const normalizedprevData = normalizeKeys(prevData);

    const normalizedChangedData = trimObject(normalizeKeys(changedData));
    const normalizedPrevData = trimObject(normalizeKeys(prevData));

    const changedKey = Object.keys(normalizedChangedData);
    const prevDatakey = Object.keys(normalizedPrevData);
    // Find common keys
    const commonKeys = changedKey.filter(key => prevDatakey.includes(key));

    // Compare values for common keys
    const result = commonKeys.every(key => normalizedChangedData[key] == normalizedPrevData[key]);
    return result;


}


function generateSequenceForKey(data, key) {


    // Check if the key value is '-1'
    if (data[key] == '-1') {
        data[key] = '-1';
        return;
    }

    // Split the input string by comma and map to numbers
    const parts = data[key].split(',').map(Number);
    if (parts.length === 1) {
        return;
    }

    // Sort the parts array
    parts.sort((a, b) => a - b);

    // Convert the sorted array back to a comma-separated string
    data[key] = parts.join(',');
}

// Function to update the data object
function updateDataObject(data) {
    ['type', 'zone', 'ssa', 'circle'].forEach((e) => {
        data[e] = data[e]?.split(',').map(e => +e).sort((a, b) => a - b).toString()
    })
    return data;
}



// api of add update report creation 
userCtrl.addUpdateReport = async (req, res) => {
    try {

        let reportData = CryptoJS.AES.decrypt(req.body.obj, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        let parseReportData = JSON.parse(reportData);

        const { REPOID, REPO_NAME, REPO_HEADER, QUERY, PROCESS_TYPE, EXECUTION_TYPE, PARENT_TYPE_ID, TYPE_ID, FILTER_TYPE, FILTER_FIELDS, REPORT_CIRCLE, REPORT_BA, OUTPUT, STATUS, IS_QUERY_BASED } = parseReportData;

        let data_obj = [
            { REPOID: [/^.{1,100}$/, 0, 1] },
            { REPO_NAME: [singleSpaceValidation, 1, ""] },
            { REPO_HEADER: [singleSpaceValidation, 1, ""] },
            { QUERY: [/^.{1,4000}$/, 1, ""] },
            { PROCESS_TYPE: [/^.{1,100}$/, 1, ""] },
            { EXECUTION_TYPE: [/^.{1,100}$/, 1, ""] },
            { PARENT_TYPE_ID: [/^.{1,100}$/, 1, 1] },
            { TYPE_ID: [/^.{1,100}$/, 1, 1] }
        ];

        let repoFolderName = '';
        if (!REPOID) {

            const sql = `SELECT * FROM public.get_report_path($1,$2)`;
            const result = await dbCon.query(sql, [TYPE_ID, PARENT_TYPE_ID]);
            const repoData = keysToUpperCase(result?.rows);

            repoFolderName = `${repoData[0].PARENT_NAME.replace(" ", "_")}/${repoData[0].TYPE_NAME.replace(" ", "_")}`;
        }

        const usr = parseJwt(req.headers.authorization);
        const created_updateBy = usr.USER_ID;

        let query = QUERY.toLowerCase();
        const preventKeys = query.includes("parallel");
        const circleKey = query.includes("#circle");
        const baKey = query.includes("#ba");
        const reportCircle = REPORT_CIRCLE == true ? 1 : 0;
        const reportBa = REPORT_BA == true ? 1 : 0;

        // Filter Type 1 Validation
        if (FILTER_TYPE == "1") {
            const isFilterFieldsEmpty = !FILTER_FIELDS || FILTER_FIELDS === "[]";
            const isCircleInvalid = !REPORT_CIRCLE || REPORT_CIRCLE === "" || REPORT_CIRCLE === "0";
            const isBAInvalid = !REPORT_BA || REPORT_BA === "" || REPORT_BA === "0";

            if (isFilterFieldsEmpty && isCircleInvalid && isBAInvalid) {
                return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Invalid circle, BA data, or filter fields." }]));
            }

            if (!isBAInvalid && isCircleInvalid) {
                return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Please check circle or BA filter value." }]));
            }

            if (isCircleInvalid && isFilterFieldsEmpty) {
                return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Invalid circle, BA data, or filter fields." }]));
            }
        }

        // Query Validation
        if (PROCESS_TYPE === "2" && !query.startsWith("select") && (query.startsWith("drop") || query.startsWith("delete"))) {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "Procedure cannot start with DROP or DELETE keyword!" }));
        }
        else if ((PROCESS_TYPE === "2" && EXECUTION_TYPE === "2") || (PROCESS_TYPE === "2" && FILTER_TYPE === "1") || (EXECUTION_TYPE === "1" && FILTER_TYPE === "1")) {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "Please enter valid data." }));
        }

        if (preventKeys) {
            return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "PARALLEL keyword is not allowed in query field." }]));
        }

        if (PROCESS_TYPE === "1" && !query.startsWith("select")) {
            return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Query can only start with SELECT keyword!" }]));
        }
        // Filter Type 0 Validation
        if (FILTER_TYPE == "0") {
            const isBAOrCircleTrueOrOne = REPORT_BA === true || REPORT_BA === "1" || REPORT_CIRCLE === true || REPORT_CIRCLE === "1";
            if (isBAOrCircleTrueOrOne) {
                return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "You cannot proceed without changing filter values." }]));
            }
        }
        if ((REPORT_BA === "0" || REPORT_BA === false || REPORT_BA === "" || REPORT_BA === 0) && baKey === true) {
            return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Please enter valid data." }]));
        }
        // Permissions Validation
        const userPerm = CryptoJS.AES.decrypt(req.headers.permission, sceretEncrypt_Decryptkey.encrypt_decryptKey).toString(CryptoJS.enc.Utf8);
        const parsedModules = JSON.parse(JSON.parse(userPerm).MODULES);
        const module = parsedModules.find(item => item.module_id === 19);

        if (!REPOID && module.CREATE_ACCESS == 0) {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "You don't have permissions to create a report." }));
        }

        if (REPOID && module.EDIT_ACCESS == 0) {
            return res.end(commonFunction.getErrorResponse({ "ERR": "X", "MSG": "You don't have permissions to edit a report." }));
        }

        // Custom Validations
        const validation = userCtrl.customValidationsEncryptDecryption(parseReportData, res, data_obj);
        if (validation === 0) {

            const params = [
                REPOID,
                REPO_NAME,
                TYPE_ID,
                PARENT_TYPE_ID,
                REPO_HEADER,
                IS_QUERY_BASED,
                QUERY,
                FILTER_FIELDS,
                STATUS,
                PROCESS_TYPE,
                EXECUTION_TYPE,
                FILTER_TYPE,
                reportCircle,
                reportBa,
                FILTER_FIELDS,
                OUTPUT,
                created_updateBy,
                created_updateBy,
                repoFolderName

            ]



            // const params = [userId, data.page, data.size, searchBy, sortType, sortBy];
            const sql = `SELECT * FROM public.add_update_report_form($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`;
            const result = await dbCon.query(sql, params);
            const finalData = keysToUpperCase(result?.rows);

            if (finalData[0].ERR == 'X') {
                return res.end(commonFunction.getErrorResponse(finalData, finalData[0].ERR, finalData[0].MSG));
            } else {
                return res.end(commonFunction.getSuccessResponse(finalData, '', finalData[0].MSG));
            }
        } else {
            return res.end(commonFunction.getErrorResponse(validation));
        }
    } catch (error) {
        //console.log(error);
        return res.end(commonFunction.getErrorResponse(error.toString()));
    }
};


module.exports = userCtrl;