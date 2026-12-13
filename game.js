const readline = require("node:readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Базовий клас (абстракція загальних сутностей + інкапсуляція стану)
class Character {
  #health;

  constructor(name, health, attackPower) {
    if (new.target === Character) {
      throw new Error("Не можна створювати екземпляри абстрактного класу Character напряму");
    }
    this.name = name;
    this.#health = Math.max(0, health);
    this.attackPower = attackPower;
  }

  get health() {
    return this.#health;
  }

  set health(value) {
    this.#health = Math.max(0, value);
  }

  isAlive() {
    return this.#health > 0;
  }

  takeDamage(amount) {
    const damage = Math.max(0, amount);
    this.#health = Math.max(0, this.#health - damage);
    return damage;
  }

  attack(target) {
    const dealt = target.takeDamage(this.attackPower);
    console.log(
      `${this.name} атакує ${target.name} і завдає ${dealt} шкоди. HP цілі: ${target.health}`
    );
    return dealt;
  }

  showInfo() {
    console.log(`Ім'я: ${this.name}`);
    console.log(`Здоров'я: ${this.#health}`);
    console.log(`Сила атаки: ${this.attackPower}`);
  }
}

// Клас гравця
class Player extends Character {
  #gold;

  constructor(name, health = 100, attackPower = 20, gold = 0) {
    super(name, health, attackPower);
    this.#gold = Math.max(0, gold);
  }

  get gold() {
    return this.#gold;
  }

  addGold(amount) {
    if (amount > 0) {
      this.#gold += amount;
    }
  }

  // Поліморфізм: перевизначення методу атаки гравця
  attack(target) {
    const dealt = target.takeDamage(this.attackPower);
    console.log(
      `${this.name} атакує і завдає ${dealt} шкоди. HP монстра: ${target.health}`
    );
    return dealt;
  }

  // Поліморфізм: розширення виводу інформації про гравця
  showInfo() {
    console.log("--- Інформація про персонажа ---");
    super.showInfo();
    console.log(`Золото: ${this.#gold}`);
    console.log("--------------------------------\n");
  }
}

// Клас монстра
class Monster extends Character {
  constructor(name = "Монстр", health = 60, attackPower = 10, rewardGold = 30) {
    super(name, health, attackPower);
    this.rewardGold = rewardGold;
  }

  // Поліморфізм: перевизначення методу атаки монстра у відповідь
  attack(target) {
    const dealt = target.takeDamage(this.attackPower);
    console.log(
      `${this.name} атакує у відповідь і завдає ${dealt} шкоди. HP гравця: ${target.health}`
    );
    return dealt;
  }

  showInfo() {
    console.log(`Монстр: ${this.name} | HP: ${this.health} | Атака: ${this.attackPower}`);
  }
}

// Клас керування ігровим процесом
class Game {
  constructor(player, rooms, rlInterface) {
    this.player = player;
    this.rooms = rooms;
    this.rl = rlInterface;
    this.isGameOver = false;
    this.completedAllRooms = false;
  }

  fightMonster() {
    const monster = new Monster("Монстр", 60, 10, 30);
    let round = 1;

    console.log(
      `Починається бій із монстром! (HP монстра: ${monster.health}, атака: ${monster.attackPower})`
    );

    while (this.player.isAlive() && monster.isAlive()) {
      console.log(`\nРаунд ${round}:`);

      this.player.attack(monster);

      if (monster.isAlive()) {
        monster.attack(this.player);
      }

      round++;
    }

    if (this.player.isAlive() && !monster.isAlive()) {
      this.player.addGold(monster.rewardGold);
      console.log(`\nВи перемогли монстра та отримали ${monster.rewardGold} золота!`);
    } else if (!this.player.isAlive() || monster.isAlive()) {
      this.isGameOver = true;
      console.log("\nМонстр виявився сильнішим...");
    }
  }

  handleRoomEvent(roomNumber) {
    switch (roomNumber) {
      case 1:
        console.log("Ви натрапили на пастку в темному коридорі!");
        this.player.takeDamage(15);
        console.log(`Втрачено 15 здоров'я. Поточне здоров'я: ${this.player.health}`);
        break;

      case 2:
        this.fightMonster();
        break;

      case 3:
        console.log("Ви знайшли стародавню скарбницю!");
        this.player.addGold(100);
        console.log(`Отримано 100 золота. Поточне золото: ${this.player.gold}`);
        break;

      default:
        console.log("Порожня кімната, нічого не відбувається.");
        break;
    }

    if (!this.player.isAlive()) {
      this.isGameOver = true;
    }
  }

  checkGameResult() {
    console.log("\n=== Підсумок гри ===");

    if (this.player.isAlive() && this.completedAllRooms && !this.isGameOver) {
      console.log(
        `Перемога! ${this.player.name} вижив і успішно пройшов усі кімнати.`
      );
    } else if (!this.player.isAlive()) {
      console.log(`Поразка! ${this.player.name} загинув у підземеллі.`);
    } else {
      console.log(
        `Гру завершено. ${this.player.name} не пройшов усі випробування.`
      );
    }

    console.log(`Зібрано золота: ${this.player.gold}`);
  }

  async start() {
    const rawName = await this.rl.question("Введіть ім'я героя: ");
    const heroName = rawName.trim() || "Безіменний";
    this.player = new Player(heroName, 100, 20, 0);

    console.log(`\nВітаємо, ${this.player.name}!`);
    console.log("Ваша пригода починається!\n");

    this.player.showInfo();

    for (let i = 0; i < this.rooms.length; i++) {
      const roomNumber = i + 1;
      console.log(`\n>>> Кімната ${roomNumber}: ${this.rooms[i]}`);

      this.handleRoomEvent(roomNumber);

      if (!this.player.isAlive() || this.isGameOver) {
        break;
      }

      if (i === this.rooms.length - 1 && this.player.isAlive()) {
        this.completedAllRooms = true;
      }
    }

    this.checkGameResult();
  }
}

async function main() {
  const rooms = ["Темний коридор", "Кімната монстра", "Скарбниця"];
  const game = new Game(null, rooms, rl);
  await game.start();
}

main().finally(() => rl.close());
          
