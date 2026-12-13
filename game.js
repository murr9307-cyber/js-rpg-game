const readline = require("node:readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  const name = await rl.question("Введіть ім'я героя: ");

  // Завдання 1. Створення персонажа (типи даних: string, number, boolean)
  const heroName = name.trim() || "Безіменний"; // string
  let health = 100; // number
  const attackPower = 20; // number
  let gold = 0; // number
  let isGameOver = false; // boolean

  console.log(`\nВітаємо, ${heroName}!`);
  console.log("Ваша пригода починається!\n");

  // Завдання 2. Функція інформації про персонажа
  function showPlayerInfo() {
    console.log("--- Інформація про персонажа ---");
    console.log(`Ім'я: ${heroName}`);
    console.log(`Здоров'я: ${health}`);
    console.log(`Сила атаки: ${attackPower}`);
    console.log(`Золото: ${gold}`);
    console.log("--------------------------------\n");
  }

  // Завдання 5. Бій із монстром (функції та цикл while)
  function fightMonster() {
    let monsterHealth = 60;
    const monsterAttack = 10;
    let round = 1;

    console.log("Починається бій із монстром! (HP монстра: 60, атака: 10)");

    while (health > 0 && monsterHealth > 0) {
      console.log(`\nРаунд ${round}:`);

      // 1-2. Гравець атакує монстра
      monsterHealth -= attackPower;
      console.log(
        `${heroName} атакує і завдає ${attackPower} шкоди. HP монстра: ${Math.max(0, monsterHealth)}`
      );

      // 3. Якщо монстр залишився живим, він атакує у відповідь
      if (monsterHealth > 0) {
        health -= monsterAttack;
        console.log(
          `Монстр атакує у відповідь і завдає ${monsterAttack} шкоди. HP гравця: ${Math.max(0, health)}`
        );
      }

      round++;
    }

    // Перевірка результату бою (з використанням логічних операторів)
    if (health > 0 && monsterHealth <= 0) {
      gold += 30;
      console.log("\nВи перемогли монстра та отримали 30 золота!");
    } else if (!(health > 0) || monsterHealth > 0) {
      isGameOver = true;
      console.log("\nМонстр виявився сильнішим...");
    }
  }

  // Завдання 4. Події в кімнатах (розгалуження)
  function handleRoomEvent(roomNumber) {
    switch (roomNumber) {
      case 1:
        console.log("Ви натрапили на пастку в темному коридорі!");
        health -= 15;
        if (health < 0) {
          health = 0;
        }
        console.log(`Втрачено 15 здоров'я. Поточне здоров'я: ${health}`);
        break;

      case 2:
        fightMonster();
        break;

      case 3:
        console.log("Ви знайшли стародавню скарбницю!");
        gold += 100;
        console.log(`Отримано 100 золота. Поточне золото: ${gold}`);
        break;

      default:
        console.log("Порожня кімната, нічого не відбувається.");
        break;
    }

    if (health <= 0) {
      isGameOver = true;
    }
  }

  // Завдання 6. Перевірка перемоги
  function checkGameResult(completedAllRooms) {
    console.log("\n=== Підсумок гри ===");

    if (health > 0 && completedAllRooms && !isGameOver) {
      console.log(
        `Перемога! ${heroName} вижив і успішно пройшов усі кімнати.`
      );
    } else if (health <= 0) {
      console.log(`Поразка! ${heroName} загинув у підземеллі.`);
    } else {
      console.log(`Гру завершено. ${heroName} не пройшов усі випробування.`);
    }

    console.log(`Зібрано золота: ${gold}`);
  }

  showPlayerInfo();

  // Завдання 3. Проходження кімнат (цикли)
  const rooms = ["Темний коридор", "Кімната монстра", "Скарбниця"];
  let completedAllRooms = false;

  for (let i = 0; i < rooms.length; i++) {
    const roomNumber = i + 1;
    console.log(`\n>>> Кімната ${roomNumber}: ${rooms[i]}`);

    handleRoomEvent(roomNumber);

    if (health <= 0 || isGameOver) {
      break;
    }

    if (i === rooms.length - 1 && health > 0) {
      completedAllRooms = true;
    }
  }

  checkGameResult(completedAllRooms);
}

main().finally(() => rl.close());
  
