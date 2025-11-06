/*
 * Project Name: BSNL_CONS_MIS.
 * Date: 24/08/2023
 * Author:Shivam Shakya
 * Contact: Echelon Edge MIS Development Team.
 * Copyright: Echelon Edge Pvt. Ltd.
 */


//const connection = require('../CommonFiles/connection').dbConnection;
const { dbConnection } = require("../CommonFiles/connection");
const dashboardCtrl = {};
const oracledb = require('oracledb');
const commonFunction = require('../CommonFiles/commonFunction');
var dbCon;
var myCon = dbConnection.then((client) => {
    dbCon = client;
    // console.log("PostgreSQL client assigned in usercontroller:", new Date());
}).catch((err) => {
    console.error("Error assigning PostgreSQL client in usercontroller:", err.message, new Date());
});

// we get chart data from this api
dashboardCtrl.getDashboardChartData_old = async (req, res) => {
    try {

        const sql = `SELECT * FROM public.get_dashboard_data()`;
        dbCon.query(sql, function (error, result) {
            if (error) {
                console.error("DB Error:", error);
                //apiHelper.makeResponse(res, error, 'No enterprise found', false);
            } else {

                // const finalData = await commonFunction.getResultSet(result.outBinds.A_CURSOR);
                // const finalData1 = await commonFunction.getResultSet(result.outBinds.B_CURSOR);
                // const finalData2 = await commonFunction.getResultSet(result.outBinds.C_CURSOR);
                // const finalData3 = await commonFunction.getResultSet(result.outBinds.D_CURSOR);
                // if (finalData, finalData1, finalData2, finalData3) {
                //     res.end(commonFunction.getSuccessResponse([finalData, finalData1, finalData2, finalData3], '', '', '', ''));
                // } else {
                //     res.end(commonFunction.getErrorResponse(finalData.err, finalData1.err, finalData2.err, finalData3.err));
                // }
                if (result.rows.length > 0) {

                    //console.log(result.rows.circle_wise, "pp")


                    //console.log(result.rows, "result.rows")
                    // apiHelper.makeResponse(res, result.rows, 'Enterprise  retrieved successfully', true);
                } else {
                    //apiHelper.makeResponse(res, [], 'No enterprise found', true);
                }
            }
        });


    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }

}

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

dashboardCtrl.getDashboardChartData = async (req, res) => {
    try {
        const sql = `SELECT * FROM public.get_dashboard_data()`;
        const result = await dbCon.query(sql);

        if (!result.rows || result.rows.length === 0) {
            return res.end(commonFunction.getErrorResponse([{ MSG: 'No data found' }]));
        }

        let data = result.rows[0]; // अब data में summary, circle_wise, active_postpaid, job_monitoring है

        // console.log(data)

        // Optional: convert keys to uppercase recursively for summary, circle_wise, active_postpaid
        const summary = keysToUpperCase(data.summary);
        const circleWise = keysToUpperCase(data.circle_wise);
        const activePostpaid = keysToUpperCase(data.active_postpaid);
        let jobMonitoring = keysToUpperCase(data.job_monitoring);





        // Transform jobMonitoring using a simple function
        const transformedData = jobMonitoring.map(item => ({
            JOB_JSON: transformJobJson(item.JOB_JSON)
        }));


        // console.log(circleWise, "circleWise")
        // console.log(activePostpaid, "activePostpaid")
        // console.log(jobMonitoring, "activePostpaid")





        // JOB_MONITORING: parse stringified JSON in each row
        // JOB_MONITORING: data.job_monitoring is already object


        // console.log(summary, "SUMMARY");
        // console.log(circleWise, "CIRCLE_WISE");
        // console.log(activePostpaid, "ACTIVE_POSTPAID");
        // console.log(jobMonitoring, "JOB_MONITORING");

        res.end(commonFunction.getSuccessResponse(
            [summary, circleWise, activePostpaid, transformedData],
            'Dashboard data retrieved successfully', '', '', ''
        ));
    } catch (error) {
        console.error("DB Error:", error);
        res.end(commonFunction.getErrorResponse(error));
    }
};


function transformJobJson(jobJson) {
    let jsonString;

    // Check if jobJson is an object with a nested JOB_JSON property
    if (typeof jobJson === 'object' && jobJson !== null && jobJson.JOB_JSON) {
        jsonString = jobJson.JOB_JSON;
    } else if (typeof jobJson === 'string') {
        // If jobJson is already a string, use it directly
        jsonString = jobJson;
    } else if (typeof jobJson === 'object' && jobJson !== null) {
        // If jobJson is an object with job_name and details, stringify it
        return JSON.stringify({
            JOB_NAME: jobJson.job_name || '',
            DETAILS: jobJson.details || []
        });
    } else {
        // Fallback: return empty string for invalid input
        return '';
    }

    // Perform string replacement to convert job_name and details to uppercase
    return jsonString
        .replace(/"job_name"\s*:/g, '"JOB_NAME":')
        .replace(/"details"\s*:/g, '"DETAILS":');
}







// total  circle,zone,user,report counts on dashboard
dashboardCtrl.getDashboardCount_old = async (req, res) => {

    try {
        if (!req.payload.USER_ID) {
            res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "user id is required" }]));
        }

        console.log(typeof (req.payload.USER_ID), "req.payload.USER_ID")

        const params = [
            req.payload.USER_ID,
        ];

        const sql = `SELECT * FROM public.get_dashboard_counts($1)`;
        const result = await dbCon.query(sql, params);
        const data = result?.rows;


        // const finalData = [data];
        // const getPermData = result?.rows[0].permissions || [];



    } catch (error) {
        console.log(error)
        res.end(commonFunction.getErrorResponse(error));
    }
}

dashboardCtrl.getDashboardCount = async (req, res) => {
    try {
        const userId = Number(req.payload.USER_ID); // ensure number

        if (isNaN(userId)) {
            return res.end(commonFunction.getErrorResponse([{ "ERR": "X", "MSG": "Valid user id is required" }]));
        }

        const sql = `SELECT * FROM public.get_dashboard_counts($1)`;
        const params = [userId];

        const result = await dbCon.query(sql, params);
        let data = result.rows;
        data = keysToUpperCase(data);

        //console.log(data, "g")


        res.end(commonFunction.getLoginSuccessResponse(data));


        //console.log(data, "Dashboard Data");
        //res.end(JSON.stringify(data));

    } catch (error) {
        console.error(error);
        res.end(commonFunction.getErrorResponse(error));
    }
}


module.exports = dashboardCtrl;