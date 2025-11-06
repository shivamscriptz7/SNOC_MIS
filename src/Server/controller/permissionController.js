/*
 * Project Name: BSNL_CONS_MIS.
 * Date: 20/06/2023
 * Author:Kajal Gulyani
 * Author: Rahul Kumar
 * Contact: Echelon Edge MIS Development Team.
 * Copyright: Echelon Edge Pvt. Ltd.
 */

"use strict";
//const connection = require("../CommonFiles/connection").dbConnection;
const { dbConnection } = require("../CommonFiles/connection");
const permCtrl = {};
const oracledb = require("oracledb");
const auth = require("../CommonFiles/authService");
const commonFunction = require("../CommonFiles/commonFunction");
const CryptoJS = require("crypto-js");
// const _ = require("underscore");
var dbCon;
var myCon = dbConnection.then((client) => {
    dbCon = client;
}).catch((err) => {
    console.error("Error assigning PostgreSQL client in usercontroller:", err.message, new Date());
});

permCtrl.customValidations = (req, res, validation_obj) => {
    for (let i = 0; i < validation_obj.length; i++) {
        //check key is available or not in req.body
        if (req.body[Object.keys(validation_obj[i])]) {
            let bodyVaule = req.body[Object.keys(validation_obj[i])];
            if (typeof Object.values(validation_obj[i])[0][2] == typeof bodyVaule) {
                if (
                    !Object.values(validation_obj[i])[0][0].test(
                        typeof bodyVaule == typeof "" ? bodyVaule?.trim() : bodyVaule
                    )
                ) {
                    return [
                        {
                            ERR: "X",
                            MSG: "Enter " + Object.keys(validation_obj[i]) + " valid data.",
                        },
                    ];
                }
            } else {
                return [
                    {
                        ERR: "X",
                        MSG:
                            Object.keys(validation_obj[i]) +
                            " Should be in " +
                            typeof Object.values(validation_obj[i])[0][2] +
                            " format.",
                    },
                ];
            }
            //check regex with req.body
        } else {
            //check required fields
            if (Object.values(validation_obj[i])[0][1] == 1) {
                return [
                    {
                        ERR: "X",
                        MSG: Object.keys(validation_obj[i]) + " is required field.",
                    },
                ];
            }
        }
    }
    return 0;
};

// used for get module list
// permCtrl.getModuleList = async (req, res) => {
//     try {
//         const result = await dbCon.execute(
//             `BEGIN GET_MODULE_LIST(:CUR_DATA);END;`,
//             {
//                 CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
//             },
//             {}
//         );
//         const finalData = await commonFunction.getResultSet(
//             result.outBinds.CUR_DATA
//         );
//         res.end(
//             commonFunction.getSuccessResponse(
//                 finalData,
//                 "",
//                 "module List Fetch Successfully"
//             )
//         );
//     } catch (error) {
//         res.end(commonFunction.getErrorResponse(error));
//     }
// };








// used for get module list
permCtrl.getModuleList = async (req, res) => {
    try {
        // PostgreSQL function call
        const query = `SELECT * FROM public.get_module_list();`;

        const result = await dbCon.query(query);
        const rows = result.rows;

        // Map Oracle-style response
        const finalData = rows.map(r => ({
            MODULES_ID: r.modules_id,
            MODULES_NAME: r.modules_name,
            ICON: r.icon,
            SUB_MODULES: r.sub_modules  // Already JSON from function
        }));

        res.end(
            commonFunction.getSuccessResponse(
                finalData,
                "",
                "Module List Fetch Successfully"
            )
        );
    } catch (error) {
        console.error("Error fetching module list:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};


// used for get module list
permCtrl.getMenupermissions_old45 = async (req, res) => {

    let usr = parseJwt(req.headers.authorization);
    let user_name = usr.USER_NAME;


    try {
        if (!user_name) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "user name is required field." },
                ])
            );
        } else {
            const result = await dbCon.execute(
                `BEGIN GET_MENU_PERMISSIONS(:user_name,:CUR_DATA,:P_CURSOR);END;`,
                {
                    user_name: {
                        dir: oracledb.BIND_IN,
                        type: oracledb.STRING,
                        val: user_name,
                    },
                    CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
                    P_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
                },
                {}
            );

            const finalData = await commonFunction.getResultSet(
                result.outBinds.CUR_DATA
            );
            const permData = await commonFunction.getResultSet(
                result.outBinds.P_CURSOR
            );
            res.end(commonFunction.getLoginSuccessResponse(finalData, "", permData));
        }
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
};




permCtrl.getMenupermissions = async (req, res) => {
    let usr = parseJwt(req.headers.authorization);
    let user_name = usr.USER_NAME;


    try {
        if (!user_name) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "user name is required field." },
                ])
            );
        } else {

            const sql = 'SELECT * FROM public.get_menu_permissions_fn($1)';
            const params = [user_name]; // pass username or other required params
            const result = await dbCon.query(sql, params);
            let data = result.rows[0];

            data = keysToUpperCase(data);
            const modulesArray = [
                {
                    ROLE_ID: data.ROLE_ID,
                    USER_ID: data.USER_ID, // number me convert kar diya
                    MODULES: data.MODULES // yeh already stringify hai
                }
            ];

            // JSONRESULT ka array alag
            const jsonResultArray = [
                {
                    JSONRESULT: data.JSONRESULT // yeh bhi stringify hi rahega
                }
            ];

            res.end(commonFunction.getLoginSuccessResponse(modulesArray, "", jsonResultArray));
        }
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
};

function parseJwt(token) {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
}

permCtrl.getMenupermissions_old = async (req, res) => {


    try {
        if (!req.query.USER_NAME) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "user name is required field." },
                ])
            );
        } else {
            const result = await dbCon.execute(
                `BEGIN GET_MENU_PERMISSIONS(:user_name,:CUR_DATA,:P_CURSOR);END;`,
                {
                    user_name: {
                        dir: oracledb.BIND_IN,
                        type: oracledb.STRING,
                        val: req.query.USER_NAME,
                    },
                    CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
                    P_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
                },
                {}
            );

            const finalData = await commonFunction.getResultSet(
                result.outBinds.CUR_DATA
            );
            const permData = await commonFunction.getResultSet(
                result.outBinds.P_CURSOR
            );
            res.end(commonFunction.getLoginSuccessResponse(finalData, "", permData));
        }
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
};

// used for get module list based on report
permCtrl.getModuleListBasedOnReport = async (req, res) => {
    try {
        const result = await dbCon.execute(
            `BEGIN GET_MODULE_LIST_BASEDON_REPORT(:CUR_DATA);END;`,
            {
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },
            {}
        );
        const finalData = await commonFunction.getResultSet(
            result.outBinds.CUR_DATA
        );
        res.end(
            commonFunction.getSuccessResponse(
                finalData,
                "",
                "module List Fetch Successfully"
            )
        );
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};
// get all role permissions
permCtrl.getAllRolePermissions_old = async (req, res) => {
    try {
        const result = await dbCon.execute(
            `BEGIN GET_ALL_ROLE_PERMISSIONS(:CUR_DATA);END;`,
            {
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },
            {}
        );
        const finalData = await commonFunction.getResultSet(
            result.outBinds.CUR_DATA
        );
        res.end(commonFunction.getSuccessResponse(finalData, ""));
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};
// used for unassigned role list
permCtrl.getUnassignedRole = async (req, res) => {
    try {
        // PostgreSQL function call
        const query = `SELECT * FROM public.get_unassigned_role_permissions();`;
        const result = await dbCon.query(query); // assuming dbCon is pg client
        const rows = result.rows;

        // Map keys to uppercase like Oracle style
        const finalData = rows.map(r => ({
            ROLE_ID: r.role_id,
            ROLE_NAME: r.role_name,
            ROLE_DESC: r.role_desc
        }));

        if (finalData.length === 0) {
            res.end(commonFunction.getSuccessResponse([], "", "No unassigned roles found"));
        } else {
            res.end(commonFunction.getSuccessResponse(finalData, "", finalData[0]));
        }
    } catch (error) {
        console.error("Error fetching unassigned roles:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};


// get  permissions by role id
permCtrl.getPermissionsByRoleId = async (req, res) => {
    try {
        if (!req.query.role_id) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "role id is required field." },
                ])
            );
        }

        const roleId = Number(req.query.role_id);
        const sql = `SELECT module FROM get_role_permissionlist_by_role_id($1);`;
        const values = [roleId];

        const result = await dbCon.query(sql, values);

        // const finalData = {
        //     role_id: req.query.role_id,
        //     Data: result.rows, // [{ module: '...[JSON string]...' }]
        // };


        const finalData = {
            role_id: req.query.role_id,
            Data: result.rows.map(r => ({ MODULE: r.module })), // key renamed to MODULE
        };
        res.end(commonFunction.getSuccessResponse(finalData, "", ""));
    } catch (error) {
        console.error("Error in getPermissionsByRoleId:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};


permCtrl.fetchActiveUsers = async (req, res) => {
    try {
        // const result = await dbCon.execute(
        //     `BEGIN GET_ACTIVE_USERS (:P_USER_ID,:CUR_DATA);END;`,
        //     {
        //         P_USER_ID: { dir: oracledb.BIND_IN, val: req.query.USER_ID },
        //         CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
        //     },
        //     {}
        // );
        // const finalData = await commonFunction.getResultSet(
        //     result.outBinds.CUR_DATA
        // );

        const sql = 'SELECT * FROM get_active_users($1)';
        const result = await dbCon.query(sql, [req.query.USER_ID]);
        //const finalData = keysToUpperCase(result?.rows);


        const finalData = result.rows.map(row => ({
            USER_ID: row.USER_ID,
            FULL_NAME: row.FULL_NAME
        }));

        console.log(finalData, "finalData")
        res.end(commonFunction.getSuccessResponse(finalData));
    } catch (error) {
        console.log(error);
        res.end(commonFunction.getErrorResponse(error));
    }
};

/**this method used for types Data which assigned to user */
permCtrl.getRepoData = async (req, res) => {
    try {

        const sql = 'SELECT * FROM get_report_data($1)';
        const result = await dbCon.query(sql, [req.query.userId]);

        const resultData = result?.rows;

        const finalData = resultData.map(row => {
            const newObj = {};
            for (const key in row) {
                newObj[key.toUpperCase()] = row[key];

            }
            return newObj;
        });

        const sqlEdit = 'SELECT * FROM get_user_permissions_type_data($1)';
        const editResult = await dbCon.query(sqlEdit, [req.query.userId]);
        const editData = transformDBResult(editResult?.rows, ['REPORT_ID', 'TYPE_ID']);

        let responseData;

        if (req.query.flag == 2) {
            // Use For ViewScreen

            responseData = viewbuildTree(finalData, null, editData);
        } else {
            //Use For Add Edit Screen

            responseData = buildTree(finalData, null, editData);
        }

        res.end(
            commonFunction.getSuccessResponse(
                responseData,
                "",
                "Report List Fetch Successfully"
            )
        );
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};

/**this method used for  get types and role wise menu Data  */
// permCtrl.getRoleTypeMenu = async (req, res) => {
//     try {
//         if (!req.query.roleId) {
//             res.end(
//                 commonFunction.getErrorResponse([
//                     { ERR: "X", MSG: "role id is required field." },
//                 ])
//             );
//         } else if (!req.query.userId) {
//             res.end(
//                 commonFunction.getErrorResponse([
//                     { ERR: "X", MSG: "user id is required field." },
//                 ])
//             );
//         } else {
//             const result = await dbCon.execute(
//                 `BEGIN GET_ROLE_TYPE_WISE_MENUDATA(:roleId,:userId,:CUR_DATA);END;`,
//                 {
//                     roleId: {
//                         dir: oracledb.BIND_IN,
//                         type: oracledb.STRING,
//                         val: req.query.roleId,
//                     },
//                     userId: {
//                         dir: oracledb.BIND_IN,
//                         type: oracledb.STRING,
//                         val: req.query.userId,
//                     },
//                     CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
//                 },
//                 {});
//             const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);
//             let responseData = menuBuildTree(finalData);
//             res.end(commonFunction.getLoginSuccessResponse(responseData, finalData, finalData));
//         }
//     } catch (error) {
//         console.log(error);
//         res.end(commonFunction.getErrorResponse(error));
//     }
// };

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

permCtrl.getRoleTypeMenu = async (req, res) => {
    try {

        // Validate roleId and userId
        if (!req.query.roleId) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "role id is required field." }
                ])
            );
        }
        if (!req.query.userId) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "user id is required field." }
                ])
            );
        }

        // Start transaction
        await dbCon.query('BEGIN');
        // Call the PostgreSQL procedure
        const queryText = 'CALL get_role_type_wise_menudata_proc_final($1, $2, $3)';
        const queryValues = [req.query.roleId, req.query.userId, 'my_cursor'];
        await dbCon.query(queryText, queryValues);
        // Fetch data from the cursor
        const cursorResult = await dbCon.query('FETCH ALL IN my_cursor').catch(err => {
            throw new Error(`Failed to fetch my_cursor: ${err.message}`);
        });

        // Close the cursor
        await dbCon.query('CLOSE my_cursor');
        // Commit transaction
        await dbCon.query('COMMIT');

        // Process cursor result using getResultSet
        // const finalData = cursorResult.rows;
        const finalData = cursorResult.rows.map(row => keysToUpperCase(row));
        // Build tree structure
        const responseData = menuBuildTree(finalData);
        // Check if data is valid
        if (responseData && finalData && finalData.length > 0) {
            res.end(commonFunction.getLoginSuccessResponse(responseData, finalData, finalData));
        } else {
            res.end(commonFunction.getErrorResponse('No data in my_cursor'));
        }
    } catch (error) {
        // Roll back transaction on error
        if (dbCon) {
            await dbCon.query('ROLLBACK').catch(rollbackErr => {
                console.error('Error during ROLLBACK:', rollbackErr.stack);
            });
        }
        console.error('Error in getRoleTypeMenu:', error.stack);
        res.end(commonFunction.getErrorResponse(error.toString()));
    }
    // Note: No client.release() since dbCon is reused
};

function keysToUpperCase(obj) {
    const newObj = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            newObj[key.toUpperCase()] = obj[key];
        }
    }
    return newObj;
}


permCtrl.getViewReportListing = async (req, res) => {
    try {
        const editResultData = await dbCon.execute(
            `BEGIN GET_USER_PERMISSIONS_TYPE_DATA(:P_USER_ID,:CUR_DATA);END;`,
            {
                P_USER_ID: {
                    dir: oracledb.BIND_IN,
                    type: oracledb.STRING,
                    val: req.query.userId,
                },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },

            {}
        );
        const editData = await commonFunction.getResultSet(
            editResultData.outBinds.CUR_DATA
        );
        const responseData = viewBuildTree(editData);
        res.end(
            commonFunction.getSuccessResponse(
                responseData,
                "",
                "Report List Fetch Successfully"
            )
        );
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};

/**this function used for making parent children structure in add edit view */
function buildTree(data, parentId = null, editPermissionData) {
    const tree = [];
    let isCheckedVar = false;
    for (const row of data) {
        if (row.PARENT_ID === parentId) {
            if (editPermissionData.some((el) => el.REPORT_ID === row.TYPE_ID)) {
                isCheckedVar = true;
            } else {
                isCheckedVar = false;
            }
            const node = {
                display: row.TYPE_NAME,
                value: row.TYPE_NAME,
                parent_Id: row.PARENT_ID,
                report_Id: row.TYPE_ID,
                isSelected: isCheckedVar,
                children: buildTree(data, row.TYPE_ID, editPermissionData),
            };

            tree.push(node);
        }
    }
    return tree;
}

/**this function used for making parent childrens sturcture in view listing */
function viewbuildTree(data, parentId = null, editPermissionData) {
    const tree = [];
    let isCheckedVar = false;
    for (const row of data) {
        if (row.PARENT_ID === parentId) {
            if (editPermissionData.some((el) => el.REPORT_ID === row.TYPE_ID)) {
                isCheckedVar = true;
            } else {
                isCheckedVar = false;
            }
            /**end */
            const node = {
                display: row.TYPE_NAME,
                value: row.TYPE_NAME,
                parent_Id: row.PARENT_ID,
                report_Id: row.TYPE_ID,
                isSelected: isCheckedVar,
                children: viewbuildTree(data, row.TYPE_ID, editPermissionData),
            };

            /** this condition used for listing view */
            if (node.children.length == 0 && node.isSelected == true) {
                tree.push(node);
            }
            if (node.children.length > 0) {
                if (!tree.includes(node)) {
                    tree.push(node);
                }
            }
            /** End */
        }
    }
    return tree;
}

function menuBuildTree(data, parentId = null) {
    const tree = [];
    for (const row of data) {
        if (row.PARENT_NAME === parentId) {
            const node = {
                display: row.MODULES_NAME,
                value: row.MODULES_NAME,
                parent_Id: row.PARENT_ID,
                parent_name: row.PARENT_NAME,
                read_access: row.READ_ACCESS,
                create_access: row.CREATE_ACCESS,
                edit_access: row.EDIT_ACCESS,
                delete_access: row.DELETE_ACCESS,
                routing: row.ROUTING,
                icon: row.ICON,
                type_id: row.MODULES_ID,
                children: menuBuildTree(data, row.MODULES_NAME),
            };
            tree.push(node);
        }
    }
    return tree;
}

permCtrl.getTypeRepoData = async (req, res) => {
    try {
        const result = await dbCon.execute(
            `BEGIN GET_USER_PERMISSIONS_TYPE_DATA(:P_USER_ID,:CUR_DATA);END;`,
            {
                P_USER_ID: {
                    dir: oracledb.BIND_IN,
                    type: oracledb.STRING,
                    val: req.query.userId,
                },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },

            {}
        );

        const finalData = await commonFunction.getResultSet(
            result.outBinds.CUR_DATA
        );
        res.end(
            commonFunction.getSuccessResponse(
                finalData,
                "",
                "Report List Fetch Successfully"
            )
        );
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};

/**this methos used for fetch list data and  */

permCtrl.fetchTypePermUserListingData = async (req, res) => {
    try {
        const data = req.query;
        const searchBy = data.search
            ? data.search
                .trim()
                .replace(/\\/g, "\\\\")
                .replace(/\"/g, '\\"')
                .replace(/\%/g, "\\%")
            : "";

        const query = `SELECT * FROM get_type_permission_list_dummy($1, $2, $3);`;
        const values = [
            parseInt(data.page, 10) || 1,
            parseInt(data.size, 10) || 10,
            searchBy
        ];

        const result = await dbCon.query(query, values);
        const resultData = transformDBResult(result?.rows, ['USER_ID',]);

        const finalData = resultData.map(row => {
            const newObj = {};
            for (const key in row) {
                newObj[key.toUpperCase()] = row[key];

            }
            return newObj;
        });

        console.log(finalData, "resultfinalData")

        const totalCount = finalData[0]?.TOTAL_COUNT






        //console.log(upperCaseData, 'resultData', totalCount, "totalCount")

        // return;





        const results = {
            total: totalCount,
            data: finalData,
        };

        res.end(
            commonFunction.getSuccessResponse(
                results,
                "",
                "Report List Fetch Successfully"
            )
        );

    } catch (error) {
        console.error("Error fetching type permission list:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};

permCtrl.fetchTypePermUserListingData_old = async (req, res) => {
    try {
        const data = req.query;
        const searchBy = data.search
            ? data.search
                .trim()
                .replace(/\\/g, "\\\\")
                .replace(/\"/g, '\\"')
                .replace(/\%/g, "\\%")
            : "";
        const result = await dbCon.execute(
            `BEGIN GET_TYPE_PERMISSION_LIST(:param_page,:param_size,:param_searchBy,:P_CURSOR,:Q_CURSOR);END;`,
            {
                param_page: { dir: oracledb.BIND_IN, val: data.page },
                param_size: { dir: oracledb.BIND_IN, val: data.size },
                param_searchBy: { dir: oracledb.BIND_IN, val: searchBy },
                P_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
                Q_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },
            {}
        );
        const finalData = await commonFunction.getResultSet(
            result.outBinds.P_CURSOR
        );
        const finalDataCount = await commonFunction.getResultSet(
            result.outBinds.Q_CURSOR
        );
        const results = {
            total: finalDataCount,
            data: finalData,
        };
        res.end(
            commonFunction.getSuccessResponse(
                results,
                "",
                "Report List Fetch Successfully"
            )
        );
    } catch (error) {
        res.end(commonFunction.getErrorResponse(error));
    }
};

/**this function used for delete type permission */
permCtrl.deleteTypePermission = async (req, res) => {
    try {

        let userID = req.body.USER_ID;
        let createdByUserIdLog = req.body.userId;
        let logDeleteReason = req.body.delete_reason;
        let paramLogAction = 'Delete';
        let userPerm = CryptoJS.AES.decrypt(
            req.headers.permission,
            "Rw7]HwL5cXH$zkh"
        ).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) => item.module_id === 8);
        if (module[0].DELETE_ACCESS == 0) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you don't have permissions" },
                ])
            );
        } else {


            //let oldData = await getRepoDatalog(userID);
            // const result = await dbCon.execute(
            //     `BEGIN DELETE_TYPE_PERMISSIONS(:P_USER_ID,:P_CREATED_BY,:CUR_DATA);END;`,
            //     {
            //         P_USER_ID: {
            //             dir: oracledb.BIND_IN,
            //             type: oracledb.NUMBER,
            //             val: req.body.USER_ID,
            //         },
            //         P_CREATED_BY: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: req.body.userId },
            //         CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            //     },
            //     {}
            // );
            // const finalData = await commonFunction.getResultSet(
            //     result.outBinds.CUR_DATA
            // );

            const sql = `SELECT * FROM public.delete_type_permissions($1,$2)`;
            const result = await dbCon.query(sql, [req.body.USER_ID, req.body.userId]);//user_id and cretaed_by
            const finalData = result?.rows;
            if (finalData[0].ERR == "X") {
                res.end(commonFunction.getErrorResponse(finalData));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, "", finalData[0]));
                //let newData = await getRepoDatalog(userID);
                //await addUpdateDataLog(oldData, newData, userID, createdByUserIdLog, paramLogAction, logDeleteReason);
            }
        }
    } catch (error) {
        console.log(error);
        res.end(commonFunction.getErrorResponse(error));
    }
};

// used for add update type Permissions
permCtrl.addUpdateTypePermissions = async (req, res) => {
    try {

        // use for get user id from user  headers.authorization
        let userAuthorization = parseJwt(req.headers.authorization);

        let userId = userAuthorization.USER_ID;

        let userPerm = CryptoJS.AES.decrypt(
            req.headers.permission,
            "Rw7]HwL5cXH$zkh"
        ).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) => item.module_id === 8);
        let data = req.body;
        let str = data.stringData.toString();


        let strArryData = str.split('#').map(e => e.split(',').map(e1 => +e1))
        let strFinaldata = strArryData.sort((a, b) => a[1] - b[1]).join('#').toString();
        // strArryData.sort((a, b) => a[1] - b[1]).join('#')
        let userID = parseInt(str?.split(',')[0]);
        let createdByUserIdLog = data.userId;

        let index = 0;
        data?.moduleArr?.forEach((element) => {
            // element.SUB_MODULES.forEach((e2) => {
            let arr = Object.values(element);
            let arr1 = [];
            for (let i = 1; i < arr.length - 2; i++) {
                arr[i] == true
                    ? (arr1[i] = 1)
                    : arr[i] == false
                        ? (arr1[i] = 0)
                        : (arr1[i] = arr[i]);
            }
            str =
                index == 0
                    ? data.role_id + arr1.toString()
                    : str + "#" + data.role_id + arr1.toString();
            index = 1;
            // })
        });
        //

        if (data.msgFlag == 0 && module[0].CREATE_ACCESS == 0) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you don't have permissions" },
                ])
            );
        } else if (data.msgFlag != 0 && module[0].EDIT_ACCESS == 0) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you don't have permissions" },
                ])
            );
        } else if (data.role_id == paredData.ROLE_ID) {
            res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you can not change your own permissions" },
                ])
            );
        } else {

            // use for get old type permisisnos data
            //let oldData = await getRepoDatalog(userID);
            let paramLogAction;
            const sql = 'SELECT * FROM add_update_type_permission($1,$2,$3)';
            const result = await dbCon.query(sql, [strFinaldata, userId, data.msgFlag]);
            const finalData = result?.rows;
            if (finalData[0].ERR == "X") {
                res.end(commonFunction.getErrorResponse(finalData, finalData[0].ERR, finalData[0].MSG));
            } else {
                res.end(commonFunction.getSuccessResponse(finalData, "", finalData[0].MSG));
                //finalData[0].LOG_ACTION_FLAG === 1 ? paramLogAction = 'Insert' : paramLogAction = 'Update';
                //let newData = await getRepoDatalog(userID);
                //await addUpdateDataLog(oldData, newData, userID, createdByUserIdLog, paramLogAction);
            }
        }
    } catch (error) {
        console.log(error);
        res.end(commonFunction.getErrorResponse(error));
    }
};

//---------------code--------------




permCtrl.addUpdateRolePermissions = async (req, res) => {
    try {

        // ======================
        // 1. Decrypt & Parse Header Data
        // ======================
        // get user id from authorization header
        let userAuthorization = parseJwt(req.headers.authorization);
        let userId = userAuthorization.USER_ID;

        let userPerm = CryptoJS.AES.decrypt(
            req.headers.permission,
            "Rw7]HwL5cXH$zkh"
        ).toString(CryptoJS.enc.Utf8);
        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let data = req.body;

        let module = parsedModules.filter((item) => item.module_id === 8);


        // ======================
        // 2. Read/Write Consistency Validation
        // ======================
        for (let num = 0; num < req.body.moduleArr.length; num++) {
            let mod = req.body.moduleArr[num];
            if (mod.READ_ACCESS == false || mod.READ_ACCESS == 0) {
                if (
                    mod.CREATE_ACCESS == 1 ||
                    mod.EDIT_ACCESS == 1 ||
                    mod.DELETE_ACCESS == 1 ||
                    mod.CREATE_ACCESS == true ||
                    mod.EDIT_ACCESS == true ||
                    mod.DELETE_ACCESS == true
                ) {
                    return res.end(
                        commonFunction.getErrorResponse([
                            { ERR: "X", MSG: `Invalid data in: ${mod?.module}` },
                        ])
                    );
                }
            }
        }


        // ======================
        // 3. Permission Validation
        // ======================
        if (module[0].CREATE_ACCESS == 0) {
            return res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: "you don't have permissions" }]));
        } else if (data.msgFlag != 0 && module[0].EDIT_ACCESS == 0) {
            return res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: "you don't have permissions" }]));
        } else if (data.role_id == paredData.ROLE_ID) {
            return res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: "you can not change your own permissions" }]));
        } else if (module[0].READ_ACCESS == 0) {
            return res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: "you can not Edit permissions" }]));
        }

        // return;

        // ======================
        // 4. Build Permission String
        // ======================
        let str = "";
        let index = 0;

        data?.moduleArr?.forEach((element) => {
            let arr = Object.values(element);
            let arr1 = [];
            for (let i = 1; i < arr.length - 2; i++) {
                arr1[i] = arr[i] === true ? 1 : arr[i] === false ? 0 : arr[i];
            }
            str =
                index == 0
                    ? data.role_id + arr1.toString()
                    : str + "#" + data.role_id + arr1.toString();
            index = 1;
        });

        // Sort & Build Final String
        let strArryData = str.split("#").map((e) => e.split(",").map((e1) => +e1));
        let strFinaldata = strArryData.sort((a, b) => a[1] - b[1]).join("#").toString();

        // Validate bits (0 or 1)
        for (let i = 0; i < strArryData.length; i++) {
            let subArray = strArryData[i];
            for (let j = 2; j <= 5; j++) {
                if (subArray[j] !== 0 && subArray[j] !== 1) {
                    return res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: "Invalid data." }]));
                }
            }
        }

        // ======================
        // 5. CALL POSTGRES FUNCTION (Direct call style)
        // ======================

        const result = await dbCon.query(
            `SELECT add_update_role_permission_dummy($1, $2, $3) AS result`,
            [userId, strFinaldata, data.msgFlag]
        );

        const responseText = result.rows[0].result;
        // Clean and parse response
        let cleanText = responseText.replace(/[()"]/g, ""); // remove parentheses and quotes
        let parts = cleanText.split(",");
        let msgPart = parts[0]?.trim();
        let errPart = parts[1]?.trim();

        let finalResult = [{ ERR: errPart, MSG: msgPart }];

        if (finalResult[0].ERR === "X") {
            res.end(commonFunction.getErrorResponse(finalResult));
        } else {
            res.end(commonFunction.getSuccessResponse(finalResult, "", finalResult[0].MSG));
        }

    } catch (error) {
        console.error("Error in addUpdateRolePermissions:", error);
        res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: error.message || error }]));
    }
};



// used for delete role permissions (PostgreSQL version)
permCtrl.deleteRolePerm = async (req, res) => {
    try {
        // decrypt user permission
        let userPerm = CryptoJS.AES.decrypt(
            req.headers.permission,
            "Rw7]HwL5cXH$zkh"
        ).toString(CryptoJS.enc.Utf8);

        let paredData = JSON.parse(userPerm);
        let parsedModules = JSON.parse(paredData.MODULES);
        let module = parsedModules.filter((item) => item.module_id === 8);

        // validate access
        let data_obj = [{ ROLE_ID: [/^.{1,100}$/, 1, 1] }];

        if (module[0].DELETE_ACCESS == 0) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you don't have permissions" },
                ])
            );
        } else if (paredData.ROLE_ID == req.body.ROLE_ID) {
            return res.end(
                commonFunction.getErrorResponse([
                    { ERR: "X", MSG: "you can not change your own permissions" },
                ])
            );
        }

        let validation = permCtrl.customValidations(req, res, data_obj);
        if (validation != 0) {
            return res.end(commonFunction.getErrorResponse(validation));
        }

        // extract inputs
        let param_user_id = parseInt(req.body.userId);
        let param_role_id = parseInt(req.body.ROLE_ID);
        let param_delete_reason = req.body.delete_reason || null;
        // ==========================
        // PostgreSQL function call
        // ==========================
        const result = await dbCon.query(
            `SELECT delete_role_permissions($1, $2, $3) AS result`,
            [param_user_id, param_role_id, param_delete_reason]
        );

        // expected format: "ERR: X, MSG: Some message"
        const responseText = result.rows[0].result;
        let finalData = [];

        // Clean and parse response
        let cleanText = responseText.replace(/[()"]/g, ""); // remove parentheses and quotes
        let parts = cleanText.split(",");
        let msgPart = parts[0]?.trim();
        let errPart = parts[1]?.trim();
        let finalResult = [{ ERR: errPart, MSG: msgPart }];
        // send response
        if (finalResult[0].ERR === "X") {
            res.end(commonFunction.getErrorResponse(finalResult));
        } else {
            res.end(commonFunction.getSuccessResponse(finalResult, "", finalResult[0].MSG));
        }
    } catch (error) {
        console.error("deleteRolePerm error:", error);
        res.end(commonFunction.getErrorResponse([{ ERR: "X", MSG: error.message }]));
    }
};






permCtrl.getAllRolePermissions = async (req, res) => {
    try {
        const data = req.query;

        const searchBy = data.search
            ? data.search
                .replace(/\\/g, "\\\\")
                .replace(/\"/g, '\\"')
                .replace(/\%/g, "\\%")
            : "";

        const page = parseInt(data.page) || 1;
        const size = parseInt(data.size) || 10;

        // PostgreSQL function call
        const query = `
            SELECT * 
            FROM public.get_role_permission_list($1, $2, $3)
        `;
        const values = [page, size, searchBy];

        const result = await dbCon.query(query, values);
        const rows = result.rows;

        // total count (as array of object like Oracle)
        const total = rows.length > 0 ? [{ COUNT: rows[0].total_count }] : [{ COUNT: 0 }];

        // data array with keys in uppercase (like Oracle)
        const finalData = rows.map(r => ({
            ROLE_ID: r.role_id,
            ROLE_NAME: r.role_name
        }));

        const results = {
            total,
            data: finalData
        };
        res.end(
            commonFunction.getSuccessResponse(
                results,
                "",
                "Role List Fetch Successfully"
            )
        );
    } catch (error) {
        console.error("Error fetching role permissions:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};



/**this method used for types Data which assigned to user */
async function getRepoDatalog(userId) {
    try {
        const result = await dbCon.execute(
            `BEGIN GET_REPORT_DATA(:userId,:CUR_DATA);END;`,
            {
                userId: {
                    dir: oracledb.BIND_IN,
                    // type: oracledb.STRING,
                    val: userId,
                },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },
            {}
        );
        const finalData = await commonFunction.getResultSet(
            result.outBinds.CUR_DATA
        );

        const editResultData = await dbCon.execute(
            `BEGIN GET_USER_PERMISSIONS_TYPE_DATA(:P_USER_ID,:CUR_DATA);END;`,

            {
                P_USER_ID: {
                    dir: oracledb.BIND_IN,

                    val: userId,
                },

                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
            },

            {}
        );

        const editData = await commonFunction.getResultSet(
            editResultData.outBinds.CUR_DATA
        );
        let responseData;
        responseData = await buildTree(finalData, null, editData);
        return responseData;
    } catch (error) {
        // res.end(commonFunction.getErrorResponse(error));
        console.log(error);
    }
};




async function addUpdateDataLog(oldData, newData, userId, createdByUserIdLog, paramLogAction, logDeleteReason) {
    try {
        const result = await dbCon.execute(
            `BEGIN ADD_TYPE_PERMISSION_OLD_VALUE_LOG(:USER_ID,:LOG_CREATED_BY_USER_ID,:P_LOG_ACTION,:LOG_OLD_VALUES,:LOG_NEW_VALUES,:PARAM_LOG_DEL_REASON,:CUR_DATA);END;`,
            {
                USER_ID: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: userId },
                LOG_CREATED_BY_USER_ID: { dir: oracledb.BIND_IN, type: oracledb.NUMBER, val: createdByUserIdLog },
                P_LOG_ACTION: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: paramLogAction },
                LOG_OLD_VALUES: { dir: oracledb.BIND_IN, type: oracledb.CLOB, val: JSON.stringify(oldData) },
                LOG_NEW_VALUES: { dir: oracledb.BIND_IN, type: oracledb.CLOB, val: JSON.stringify(newData) },
                PARAM_LOG_DEL_REASON: { dir: oracledb.BIND_IN, type: oracledb.STRING, val: logDeleteReason },
                CUR_DATA: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
            },

            {});
        const finalData = await commonFunction.getResultSet(result.outBinds.CUR_DATA);


    } catch (error) {
        console.log(error, 'err')
    }

}

module.exports = permCtrl;
