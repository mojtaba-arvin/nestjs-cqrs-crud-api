module.exports = async () => {
  if (global.__PRISMA__) {
    await global.__PRISMA__.$disconnect();
  }
};
