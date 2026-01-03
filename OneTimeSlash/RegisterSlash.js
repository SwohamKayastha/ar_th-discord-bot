require('dotenv').config({ path: '../.env' });
const { REST, Routes, ApplicationCommandOptionType } = require('discord.js');
const teams = require('../Data/teams');
// Command Definitions
const commands = [
 {
    name: 'register',
    description: 'Join Your Team for AR Tresure Hunt!',
    options: [
        {
            name: 'team_name',
            description: 'Select your team name',
            type: ApplicationCommandOptionType.String,
            choices: teams.map(team => ({
              name: team.name,
              value: team.name
            })),
            required: true,
        },
        {
            name: 'team_code',
            description: 'Enter your team code',
            type: ApplicationCommandOptionType.String,
            required: true,
        }
    ]
 }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Registering slash commands...');

    // console.log("TOKEN:", process.env.TOKEN);


    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log('Slash commands were registered successfully!');
  } catch (error) {
    console.log(`There was an error: ${error}`);
  }
})();
