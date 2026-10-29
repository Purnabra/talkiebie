const mysql = require('mysql2/promise');
const Connection = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "chatApp",
    port: "3306",
    /* enableKeepAlive: true,
     keepAliveInitialDelay: 0
 
 */
});
/*
const test = async () => {

    console.time("connection");

    const conn = await Connection.getConnection();

    console.timeEnd("connection");


    console.time("select");
    await conn.query("SELECT 1");
    console.timeEnd("select");


    console.time("query");

    await conn.query("INSERT INTO`cs_register`(`id`, `username`, `password`, `email`, `datetime`) VALUES(NULL, 'chutiya123', '1234', 'rosenbaum.jamir@example.net', '2026-09-18 21:12:29')");

    console.timeEnd("query");


    conn.release();



}
test();*/
module.exports = { Connection };