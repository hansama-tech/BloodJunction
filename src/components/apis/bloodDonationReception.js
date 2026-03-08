const bloodDonationReception = [
  {
    bloodgroup: "O-",
    donate: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    receive: ["O-"],
  },
  {
    bloodgroup: "O+",
    donate: ["O+", "A+", "B+", "AB+"],
    receive: ["O-", "O+"],
  },
  {
    bloodgroup: "A-",
    donate: ["A-", "A+", "AB-", "AB+"],
    receive: ["O-", "A-"],
  },
  {
    bloodgroup: "A+",
    donate: ["A+", "AB+"],
    receive: ["O-", "O+", "A-", "A+"],
  },
  {
    bloodgroup: "B-",
    donate: ["B-", "B+", "AB-", "AB+"],
    receive: ["O-", "B-"],
  },
  {
    bloodgroup: "B+",
    donate: ["B+", "AB+"],
    receive: ["O-", "O+", "B-", "B+"],
  },
  {
    bloodgroup: "AB-",
    donate: ["AB-", "AB+"],
    receive: ["O-", "A-", "B-", "AB-"],
  },
  {
    bloodgroup: "AB+",
    donate: ["AB+"],
    receive: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  },
];

export default bloodDonationReception;
