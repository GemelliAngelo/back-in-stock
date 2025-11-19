import fs from 'fs';
import https from 'https';
import read from 'readline';

const projectId = "54066435";
const ref = "main";
const jsFilePath = "/bootstrap.js";
const shFilePath = "/bootstrap.sh";

const Files = {
    BOOTSTRAPJS: "bootstrap.js",
    BOOTSTRAPSH: "bootstrap.sh"
}

const readLine = read.createInterface({
    input: process.stdin,
    output: process.stdout
})

const base64Decode = (data) => Buffer.from(data, 'base64').toString('utf-8')

const download = async (path, filename) => {
    const req = https.request(
        {
            host: `gitlab.com`,
            port: 443,
            path: path,
            method: `GET`
        },
        (res) => {
            //console.info("status:", res.statusCode);
            res.setEncoding('utf8');
            let response = '';
            res.on('data', (chunck) => response += chunck);
            res.on('end', async () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const fileContent = JSON.parse(response)?.content;
                    // switch case needed for Veracode
                    switch (filename) {
                        case Files.BOOTSTRAPJS:
                            fs.writeFileSync(`./${Files.BOOTSTRAPJS}`, base64Decode(fileContent));
                            break;
                        case Files.BOOTSTRAPSH:
                            fs.writeFileSync(`./${Files.BOOTSTRAPSH}`, base64Decode(fileContent));
                            break;
                    }
                } else if (res.statusCode >= 300 && res.statusCode < 400) {
                    download(filename, res.headers.location);
                } else {
                    //console.error(`Error while downloading ${filename}`);
                }
            })
        }
    )
    req.on('error', (/*err*/) => {/*console.error(`Error while downloading`, filename, ":", err)*/ });
    req.end();
}

readLine.question('Please enter your GitLab access code: ', async (accessCode) => {
    readLine.close();
    download(`/api/v4/projects/${projectId}/repository/files/${jsFilePath}?ref=${ref}&private_token=${accessCode}`, "bootstrap.js");
    download(`/api/v4/projects/${projectId}/repository/files/${shFilePath}?ref=${ref}&private_token=${accessCode}`, "bootstrap.sh");
});