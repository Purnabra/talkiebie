const path = require('path');
const express = require('express');
const apiRouter = express.Router();
const axios = require('axios').default;
const fsprom = require('fs').promises;
const jwt = require('jsonwebtoken');
const qrcode = require('qrcode');
const speakeasy = require('speakeasy');

const bcrypt = require('bcrypt');
//console.log(process.env.APP_JWT_SECRET);
//const { authenticate } = require('../config/jwtToken');

const multer = require('multer');
const upload = path.join(__dirname, '../', 'public', 'uploads');
const uploads = multer({ dest: upload });
const { Connection } = require('../config/db');


apiRouter.get('/dashboard', (req, res) => {
    //  console.log(req.session.authorization['user']);
    return res.status(200).json({ status: true, message: "welcome to the dashboard", data: req.session.authorization['user'] });
})

apiRouter.get('/chat', async (req, res) => {
    const login_id = req.session.authorization['user']['sub'];
    //console.log(req.session.authorization['user'][])
    // console.log(login_id);
    const [rows] = await Connection.query("SELECT `cs_register`.`id`,`cs_register`.`username`,`cs_user_profile`.`image` FROM `cs_register` LEFT JOIN `cs_user_profile` ON `cs_register`.`id`= `cs_user_profile`.`userid` WHERE `cs_register`.`id`!=? ORDER BY `cs_register`.`id` ", [login_id]);


    //select * from cs_register


    /* const [profile] = await Connection.query("SELECT * FROM `cs_user_profile` WHERE `userid`=? ORDER BY `id` ", [login_id]);
     rows.profile = profile;*/
    //console.log(rows);
    res.status(200).json({ status: true, data: rows });


});
apiRouter.get('/chat/room/:id', (req, res) => {
    /*const { id } = req.params;

    const chat_id = parseInt(atob(id));
    const login_id = parseInt(req.session.authorization['user']['sub']);

    const min = Math.min(chat_id, login_id);
    const max = Math.max(chat_id, login_id);

    const room_id = min + "" + max;

    console.log(room_id);

*/


    //console.log(room_id);

    return res.status(200).json({ status: true, message: "this is the json file" });



})


apiRouter.post('/profile/save', uploads.single('profileimage'), async (req, res) => {

    let insertSql, updateSql;

    const { username, displayname, bio, location } = req.body;


    if (!displayname || displayname.trim() == '') {

        return res.status(422).json({ status: 'false', message: "Display name is required" })
    }


    const userid = req.session.authorization['user']['sub'];

    const [rows] = await Connection.query("SELECT `id` FROM `cs_user_profile` WHERE `userid`=?", [userid]);


    if (req.file) {
        const { ext } = path.parse(req.file.originalname);

        const filename = req.file.filename + ext;

        const profileImage = "/uploads/" + filename;


        await fsprom.rename(path.join(__dirname, '../', 'public', 'uploads', req.file.filename), path.join(__dirname, '../', 'public', 'uploads', filename));

        insertSql = "INSERT INTO `cs_user_profile`(`userid`,`display_name`,`bio`,`location`,`image`) VALUES(?,?,?,?,'" + profileImage + "')";


        updateSql = "UPDATE `cs_user_profile` SET `display_name`=?,`bio`=?,`location`=?,`image`='" + profileImage + "' WHERE `userid`=?";

    }
    else {
        insertSql = "INSERT INTO `cs_user_profile`(`userid`,`display_name`,`bio`,`location`) VALUES(?,?,?,?)";


        updateSql = "UPDATE `cs_user_profile` SET `display_name`=?,`bio`=?,`location`=? WHERE `userid`=?";


    }

    if (rows.length > 0) {

        const [rows] = await Connection.query(updateSql, [displayname, bio, location, userid]);


    }
    else {

        const [rows] = await Connection.query(insertSql, [userid, displayname, bio, location]);


    }



    return res.status(200).json({ status: "true", message: "ok" });


})
apiRouter.get('/authenticate', async (req, res) => {
    //console.log(req.sessionID);
    //console.log(req.sessionStore);
    return res.status(200).json({ status: true });
})

apiRouter.get('/profile', async (req, res) => {
    const userid = req.session.authorization['user']['sub'];
    const [rows] = await Connection.query("SELECT * FROM `cs_user_profile` WHERE `userid`=?", [userid]);
    if (rows.length <= 0) {
        return res.status(404).json({ status: false, mesg: "Data not found" });
    }
    return res.status(200).send({ status: true, data: rows });
})

apiRouter.get('/generate2fa', async (req, res) => {
    let auth_url;

    let base64url;
    const userid = req.session.authorization['user']['sub'];

    const [rows] = await Connection.query("SELECT `id`,`secret`,`auth_url`,`is_verified` FROM `cs_authentication` WHERE `userid`=? ORDER BY `id` LIMIT 1", [userid]);



    if (rows.length > 0) {

        if (rows[0].is_verified == 'Yes') {
            return res.status(401).json({ status: false, message: "You have already enabled 2FA", verified: true });
        }
        base64url = rows[0].auth_url + `?secret=${rows[0].secret}`;
    }
    else {

        const name = `OnlyFans Clone (${req.session.authorization['user']['username']})`
        const secret = speakeasy.generateSecret({
            name: name,
            issuer: 'OnlyFans Clone',
            length: 20,
        });
        auth_url = `otpauth://totp/${encodeURIComponent(name)}`;
        const [rows] = await Connection.query("INSERT INTO `cs_authentication`(`userid`,`secret`,`auth_url`,`is_verified`) VALUES(?,?,?,?)", [userid, secret.base32, auth_url, 'No']);
        base64url = secret.otpauth_url;
    }
    //console.log(base64url)


    const base64Data = await qrcode.toDataURL(base64url);

    //  const blob = new Blob([base64Data], { type: 'image/png' });
    //  console.log(blob);

    return res.status(200).json({ status: true, data: base64Data });
})

apiRouter.post('/verify2fa', uploads.none(), async (req, res) => {
    const { token } = req.body;
    const userid = req.session.authorization['user']['sub'];
    const [rows] = await Connection.query("SELECT `secret`,`is_verified` FROM `cs_authentication` WHERE `userid`=? ORDER BY `id` LIMIT 1", [userid]);
    const valid = speakeasy.totp.verify({
        secret: rows[0].secret, // from DB
        encoding: 'base32',
        token: token,                            // from user
    });

    if (rows.length > 0) {
        if (rows[0].is_verified == 'Yes') {
            return res.status(401).json({ status: false, message: "You have already enabled 2FA" });
        }
        //base64url = rows[0].auth_url + `?secret=${rows[0].secret}`;
    }

    if (valid) {
        await Connection.query("UPDATE `cs_authentication` SET `is_verified`=? WHERE `userid`=?", ['Yes', userid]);
        return res.status(200).json({ status: true, message: "Verified" })
    } else {

        return res.status(401).json({ status: false, message: "Invalid Verification Code" })

    }
})

apiRouter.get('/checkverify', async (req, res) => {
    const userid = req.session.authorization['user']['sub'];
    const [rows] = await Connection.query("SELECT `is_verified` FROM `cs_authentication` WHERE `userid`=? ORDER BY `id` LIMIT 1", [userid]);
    if (rows.length > 0) {
        if (rows[0].is_verified == 'Yes') {
            return res.status(200).json({ status: true, message: "You have already enabled 2FA", verified: true });
        }
    }
    return res.status(200).json({ status: true, message: "You have not enabled 2FA", verified: false });
});



apiRouter.post('/change-password', uploads.none(), async (req, res) => {
    const { currentpass, newpass, confirmpass } = req.body;
    const userid = req.session.authorization['user']['sub'];
    const [rows] = await Connection.query("SELECT `password` FROM `cs_register` WHERE `id`=? ORDER BY `id` LIMIT 1", [userid]);

    if (rows.length < 1) {
        return res.status(404).json({ status: false, message: "No Data Found!!" });
    }
    const db_pass = rows[0].password;
    const d = await bcrypt.compare(currentpass, db_pass);
    if (d == false) {
        return res.status(400).json({ status: false, message: 'Invalid Password' });
    }
    if (newpass != confirmpass) {
        return res.status(400).json({ status: false, message: 'Confirm Password Does Not Match' });
    }

    const newdbpass = await bcrypt.hash(newpass, 10);
    const [rows1] = await Connection.query("UPDATE `cs_register` SET `password`=? WHERE `id`=?", [newdbpass, userid]);
    if (rows1.affectedRows > 0) {
        return res.status(200).json({ status: true, message: 'Password Changed Successfully' });
    }
    else {
        return res.status(400).json({ status: false, message: 'Failed to Change Password' });
    }



});



apiRouter.get('/logout', (req, res) => {


    req.sessionStore.destroy(req.sessionID, (err) => {

        if (err) { return res.status(500).json({ status: false, message: "Try Again Later" }) }

    })
    res.clearCookie('connect.sid');
    return res.status(200).json({ status: true, message: "Current Session Deleted" })

})







/*
apiRouter.get('/logout', (req, res) => {


    req.sessionStore.destroy(req.sessionID, (err) => {

        if (err) { return res.status(500).json({ status: false, message: "Try Again Later" }) }

    })
    res.clearCookie('connect.sid');
    return res.status(200).json({ status: true, message: "Current Session Deleted" })

})*/



module.exports = { apiRouter }