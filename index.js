const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

const root = protobuf.loadSync('employee.proto');

// Récupérer le type "Employees" défini dans employee.proto
const EmployeeList = root.lookupType('Employees');

const employees = [];

employees.push({
  id: 1,
  name: 'Ali',
  salary: 9000,
  email: 'ali@gmail.com'
});

employees.push({
  id: 2,
  name: 'Kamal',
  salary: 22000,
  email: 'kamal@gmail.com'
});

employees.push({
  id: 3,
  name: 'Amal',
  salary: 23000,
  email: 'amal@gmail.com'
});

let jsonObject = {
  employee: employees
};

console.time('JSON encode');
let jsonData = JSON.stringify(jsonObject);
console.timeEnd('JSON encode');

console.time('JSON decode');
let jsonDecoded = JSON.parse(jsonData);
console.timeEnd('JSON decode');

//console.log('JSON Data:');
//console.log(jsonData);

const options = {
  compact: true,
  ignoreComment: true,
  spaces: 0
};
console.time('XML encode');
let xmlData = "<root>\n" + convert.json2xml(jsonObject, options) + "\n</root>";
console.timeEnd('XML encode');

console.time('XML decode');
let xmlJson = convert.xml2json(xmlData, {compact: true, spaces: 0});
let xmlDecoded = JSON.parse(xmlJson);
console.timeEnd('XML decode');
//console.log('XML Data:');
//console.log(xmlData);

let errMsg = EmployeeList.verify(jsonObject);
if (errMsg) {
  throw Error(errMsg);
}

// ---------- Protobuf : encodage ----------
console.time('Protobuf encode');
let message = EmployeeList.create(jsonObject);
let buffer = EmployeeList.encode(message).finish();
console.timeEnd('Protobuf encode');

// ---------- Protobuf : décodage ----------
console.time('Protobuf decode');
let decodedMessage = EmployeeList.decode(buffer);
// Optionnel : conversion vers objet JS "classique"
let protoDecoded = EmployeeList.toObject(decodedMessage);
console.timeEnd('Protobuf decode');

fs.writeFileSync('data.json', jsonData);   // Fichier JSON
fs.writeFileSync('data.xml', xmlData);     // Fichier XML
fs.writeFileSync('data.proto', buffer);    // Fichier Protobuf binaire

const jsonFileSize = fs.statSync('data.json').size;
const xmlFileSize = fs.statSync('data.xml').size;
const protoFileSize = fs.statSync('data.proto').size;

console.log(`Taille du fichier JSON: ${jsonFileSize} octets`);
console.log(`Taille du fichier XML: ${xmlFileSize} octets`);
console.log(`Taille du fichier Protobuf: ${protoFileSize} octets`);