// Keep project descriptions and repository links consistent across all three pages.
export const projects = {
  lxeus: {
    name: "Lxeus", platform: "Discord", role: "Moderation",
    description: "I built Lxeus to help moderators answer questions and manage Discord servers. It asks for confirmation before changing server settings.",
    detail: "A suggestion and a change are two separate steps. A moderator can review the proposed setting and reject it without touching the channel.",
    slot: "botLxeus", avatar: "/images/bots/lexus.png",
    url: "https://github.com/krishna3251/lexus_dc",
  },
  rukiya: {
    name: "Rukiya", platform: "YouTube & Discord", role: "Live chat",
    description: "Rukiya answers viewers during a stream. It keeps the current conversation separate from details saved for future streams.",
    detail: "A viewer can ask what’s being played without naming the game. The answer depends on the current stream, so an old game title shouldn’t follow them into the next one.",
    slot: "botRukiya", avatar: "/images/bots/rukiya.png",
    url: "https://github.com/rukia3287-jpg/rukiya",
  },
  damu: {
    name: "Damu", platform: "Discord", role: "Server setup",
    description: "Damu turns a template into a set of channels, roles and permissions. Admins can review the proposed changes before applying them.",
    detail: "In this example you can edit a channel list. Duplicate names are removed so the preview shows exactly which channels would be created.",
    slot: "botDamu", avatar: "/images/bots/deku.png",
    url: "https://github.com/krishnverma32/damu-server-builder",
  },
  "ai-chatbot": {
    name: "AI Chatbot", platform: "Python", role: "Experiment",
    description: "I’m exploring how a chatbot can keep track of conversation context and return a structured response.",
    detail: "The small example here separates a saved preference from a temporary one. Switch between the two to see which information survives a new conversation.",
  },
  r34: {
    name: "R34", platform: "Discord", role: "Character chat",
    description: "A character chatbot with a configurable voice. The example changes how it greets a new member.",
    slot: "botR34", url: "https://github.com/krishna3251/rule-34-bot",
  },
};
