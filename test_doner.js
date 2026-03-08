const axios = require('axios');
async function test() {
  try {
    const res = await axios.post("http://localhost:3000/api/doner", {
      fullName: "Test",
      email: "test@test.com",
      bloodGroup: "O+",
      gender: "Male",
      mobileNo: "1234567890",
      lastDonationDate: "",
      birthDate: "1990-01-01",
      weight: "70",
      state: "TestState",
      district: "TestDistrict",
      city: "TestCity",
      pincode: "123456",
      village: "TestVillage",
      fullAddress: "Test Address",
      latitude: null,
      longitude: null,
      smsAlert: "Yes",
      userId: "some-user-id"
    });
    console.log(res.data);
  } catch (e) {
    console.error(e.response ? e.response.data : e.message);
  }
}
test();
