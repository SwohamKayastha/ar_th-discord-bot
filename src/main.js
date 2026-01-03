
require('dotenv').config({ path: '../.env' });
const {
  Client,
  IntentsBitField,
  ChannelType,
  GatewayIntentBits,
  PermissionsBitField,
} = require("discord.js");


//This is Where you Import Any Other files You may need ( Reccomended to Connect Functions within Interaction Handler rather than In Main)
// const team_register_handler=require("../Module/vc_creater_handler.js")
const teams = require("../Data/teams.js");
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
 
});

// const ALLOWED_ROLE_ID = '1299292137682112554';  
// const channelId = '1298881128186384466'; // Replace with the ID of the channel where reminders should be sent


// // Store scheduled events
// let scheduledEvents = [];

client.on("ready", (c) => {
  console.log(`✅ ${c.user.tag} is online.`);
  // welcome(client);
});

client.on("interactionCreate", async interaction => {
  if (interaction.commandName !== "register") return;

  console.log(" Interaction is working ");

  const user = interaction.member;
  const guild = interaction.guild;

  const teamName = interaction.options.getString("team_name");
  const teamCode = interaction.options.getString("team_code");

  const team = teams.find(t => t.name === teamName);
  if (!team || team.code !== teamCode) {
    return interaction.editReply("❌ Invalid team name or code.");
  }

  //ROLE
   let role = guild.roles.cache.find(r => r.name === teamName);

  if (!role) {
    role = await guild.roles.create({
      name: teamName,
      color: "Green",
      reason: `Role for team ${teamName}`,
    });
  }

  // Assign role to user
  if (!user.roles.cache.has(role.id)) {
    await user.roles.add(role);
  }
  
  //CATEGORY
  let category = guild.channels.cache.find(
    c => c.name === teamName && c.type === ChannelType.GuildCategory
  );

  if (!category) {
    category = await guild.channels.create({
      name: teamName,
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: role.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.Connect, 
          ],
        },
      ],
    });
  }

  // VC
 const vcName = `${teamName}`;

  // Check if VC already exists
  let vc = interaction.guild.channels.cache.find(
    ch => ch.name === vcName && ch.type === ChannelType.GuildVoice &&  ch.parentId === category.id
  );

  if (!vc) {
    console.log("🎧 Creating VC for team:", teamName);

    vc = await interaction.guild.channels.create({
      name: vcName,
      type: ChannelType.GuildVoice,
      parent: category.id,
      permissionOverwrites: [
        {
          id: interaction.guild.roles.everyone.id,
          deny: [PermissionsBitField.Flags.Connect],
        },
         {
        id: interaction.user.id,
        allow: [PermissionsBitField.Flags.Connect],
      },
      ],
    });
  }
  // else{
  // // Allow this user to join
  // await vc.permissionOverwrites.edit(user.id, {
  //   Connect: true,
  // });
  // }
  

  await interaction.reply({
    content: `Hey! Be Ready to join the game, the AR TREASURE HUNT is going to start PikPIk! Join the VC for collaborating with your team: **${vc.name}**`,
    ephemeral: true,
  });
   
});

client.login(process.env.TOKEN);