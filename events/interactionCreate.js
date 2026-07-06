const { Events } = require("discord.js");

// 슬래시 커맨드 인터랙션을 받아 client.slashCommands에서 찾아 실행
module.exports = {
  name: Events.InteractionCreate,
  once: false,
  async execute(client, interaction) {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = client.slashCommands.get(interaction.commandName);
    if (!command) {
      return;
    }

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(`Error executing slash command "${interaction.commandName}":`, error);
      const errorMessage = "명령어를 실행하는 중 오류가 발생했습니다.";
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: errorMessage, ephemeral: true });
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    }
  },
};
