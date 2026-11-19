const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const keys = new Set();
const camera = { x: 0 };
const impactDurationFrames = 6;
const screenShakeMagnitude = 8;
let impactFramesRemaining = 0;
const player = {
	x: canvas.width / 2,
	y: canvas.height / 2,
	size: 32,
	speed: 220,
	maxHealth: 100,
	health: 100,
	maxExp: 10,
	exp: 0,
	weapon: 1,
};
if (player.weapon === 1)
{
	const weapon = {
		name: "Pistol",
		damage: 3,
		fireRate: 0.75,
		velocity: 250,
		accuracy: 0.95,
	}

}	

let enemyCount = 0;
let enemyarraylist = [];

window.addEventListener("resize", () => {
	canvas.width = window.innerWidth;
	canvas.height = window.innerHeight;

	const halfSize = player.size / 2;
	player.x = Math.max(halfSize, Math.min(canvas.width - halfSize, player.x));
	player.y = Math.max(halfSize, Math.min(canvas.height - halfSize, player.y));
});

const movementKeys = new Set([
	"arrowdown",
	"arrowleft",
	"arrowright",
	"arrowup",
]);

window.addEventListener("keydown", (event) => {
	const key = event.key.toLowerCase();
	if (movementKeys.has(key)) event.preventDefault();
	keys.add(key);
});

window.addEventListener("keyup", (event) => {
	keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => keys.clear());

function update(delta) {
	const horizontal = Number(keys.has("d") || keys.has("arrowright"))
		- Number(keys.has("a") || keys.has("arrowleft"));
	const vertical = Number(keys.has("s") || keys.has("arrowdown"))
		- Number(keys.has("w") || keys.has("arrowup"));
	const length = Math.hypot(horizontal, vertical) || 1;

	player.x += (horizontal / length) * player.speed * delta;
	player.y += (vertical / length) * player.speed * delta;

	const halfSize = player.size / 2;
	player.x = Math.max(halfSize, Math.min(canvas.width - halfSize, player.x));
	player.y = Math.max(halfSize, Math.min(canvas.height - halfSize, player.y));
}

function draw() {
	context.clearRect(0, 0, canvas.width, canvas.height);
	const shake = screenShakeMagnitude * (impactFramesRemaining / impactDurationFrames);
	context.save();
	context.translate(
		(Math.random() * 2 - 1) * shake,
		(Math.random() * 2 - 1) * shake
	);

	context.fillStyle = "#87cefa";
	for (const exp of expArrayList) {
		context.beginPath();
		context.arc(exp.x, exp.y, 6, 0, Math.PI * 2);
		context.fill();
	}

	context.fillStyle = "#ffffff";
	for (const enemy of enemyarraylist) {
		const radius = enemy.size / 2;
		const indicatorSize = 11;

		context.beginPath();
		context.arc(enemy.x, enemy.y, radius, 0, Math.PI * 2);
		context.fill();

		context.save();
		context.translate(enemy.x, enemy.y);
		context.rotate(enemy.facingDirection);
		context.fillRect(
			radius - indicatorSize / 4,
			-indicatorSize / 2,
			indicatorSize,
			indicatorSize
		);
		context.restore();
	}

	context.fillStyle = "#e2c044";
	context.fillRect(
		player.x - player.size / 2,
		player.y - player.size / 2,
		player.size,
		player.size
	);
	context.restore();

	context.save();
	context.font = "24px sans-serif";
	context.fillStyle = "#ffffff";
	context.fillText(`${cx.toFixed(2)}, ${cy.toFixed(2)}`, 20, 55);

	const healthBarWidth = Math.min(300, Math.max(0, canvas.width - 40));
	const healthBarHeight = 18;
	const healthBarX = Math.floor((canvas.width - healthBarWidth) / 2);
	const healthBarY = 12;
	const healthBarBorderWidth = 2;
	const healthRatio = Math.max(0, Math.min(1, player.health / player.maxHealth));

	context.fillStyle = "#ffffff";
	context.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
	context.fillStyle = "#000000";
	context.fillRect(
		healthBarX + healthBarBorderWidth,
		healthBarY + healthBarBorderWidth,
		Math.max(0, healthBarWidth - healthBarBorderWidth * 2),
		healthBarHeight - healthBarBorderWidth * 2
	);
	context.fillStyle = "#fd0400";
	context.fillRect(
		healthBarX + healthBarBorderWidth,
		healthBarY + healthBarBorderWidth,
		Math.max(0, healthBarWidth - healthBarBorderWidth * 2) * healthRatio,
		healthBarHeight - healthBarBorderWidth * 2
	);
	context.fillStyle = "#ffffff";
	context.font = "14px sans-serif";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillText(
		`${Math.ceil(player.health)} / ${player.maxHealth}`,
		canvas.width / 2,
		healthBarY + healthBarHeight / 2
	);
	context.restore();
}

let previousTime = 0;
let framecount = 0;
let framesUntilNextSpawn = 0;
function frame(time) 
{
	if (impactFramesRemaining > 0) {
		impactFramesRemaining--;
		draw();
		requestAnimationFrame(frame);
		return;
	}

	const delta = Math.min((time - previousTime) / 1000, 0.05);
	previousTime = time;
    framecount++;
	const spawnInterval = Math.max(10, 60 - framecount / 600);
	if (framesUntilNextSpawn <= 0) {
		spawnEnemy();
		framesUntilNextSpawn = spawnInterval;
	}
	framesUntilNextSpawn--;
	moveCamera();
	bouncePlayer();
    for (const enemy of enemyarraylist) 
    {
		enemy.immunityTimer -= 1;
		if (enemy.immunityTimer < 0) enemy.immunityTimer = 0;
		checkEnemyCollisionsWithPlayer(enemy);
		moveEnemy(enemy, delta);
		bounceEnemy(enemy);
        for (const otherEnemy of enemyarraylist)
        {
            if (enemy.id !== otherEnemy.id)
            {
                pushEnemyAwayFromOtherEnemy(enemy, otherEnemy);
            }
        }
        
    }
	for (const exp of expArrayList)
	{
		if (getDistanceFromExp(exp) < 100)
		{
			const angle = Math.atan2(player.y - exp.y, player.x - exp.x);
			exp.x += Math.cos(angle) * 5;
			exp.y += Math.sin(angle) * 5;
		}
		if (getDistanceFromExp(exp) < player.size)
		{
			player.exp += exp.value;
			expArrayList.splice(expArrayList.indexOf(exp), 1);
		}
	}
	update(delta);
	draw();
	requestAnimationFrame(frame);
}

function spawnEnemy() 
{
	const spawnRadius = 800;
	const angle = Math.random() * Math.PI * 2;
	const x = player.x + (Math.cos(angle) * spawnRadius);
	const y = player.y + (Math.sin(angle) * spawnRadius);

	const enemy = 
	{
		x,
		y,
		size: 24,
		speed: 75,
		health: 10,
		damage: 5 + (framecount / 660),
		turnSpeed: 2.5,
		facingDirection: 0,
		id: enemyCount++,
		immunityTimer: 20,
		bounceAngle: 0,
		bounceStepsLeft: 0,
		expValue: 1 + (framecount / 660)
	};
	enemy.facingDirection = AngleBetweenEnemyAndPlayer(enemy);
	enemyarraylist.push(enemy);
}

function AngleBetweenEnemyAndPlayer(enemy) 
{
    return Math.atan2(player.y - enemy.y, player.x - enemy.x);
}

function pushEnemyAwayFromOtherEnemy(enemy, otherEnemy)
{
    const distance = Math.hypot(enemy.x - otherEnemy.x, enemy.y - otherEnemy.y);
    if (distance >= enemy.size) return;

    const pushDistance = enemy.size - distance;
    enemy.x += ((enemy.x - otherEnemy.x) / distance) * pushDistance;
    enemy.y += ((enemy.y - otherEnemy.y) / distance) * pushDistance;
}
let scrollSpeed = 0.65;
let cx = 0;
let cy = 0;
function moveCamera()
{
	if (player.x  > canvas.width * (3/4))
	{
		const speedMult = ((player.x - (canvas.width * (3/4))) / 10);
		player.x -= scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.x -= scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.x -= scrollSpeed * speedMult;
		}
		
		cx += scrollSpeed * speedMult;
	}
	if (player.x < canvas.width * (1/4))
	{
		const speedMult = ((canvas.width * (1/4)) - player.x) / 10;
		player.x += scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.x += scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.x += scrollSpeed * speedMult;
		}
		cx -= scrollSpeed * speedMult;
	}
	if (player.y > canvas.height * (3/4))
	{
		const speedMult = ((player.y - (canvas.height * (3/4))) / 10);
		player.y -= scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.y -= scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.y -= scrollSpeed * speedMult;
		}
		cy -= scrollSpeed * speedMult;
	}
	if (player.y < canvas.height * (1/4))
	{
		const speedMult = ((canvas.height * (1/4)) - player.y) / 10;
		player.y += scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.y += scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.y += scrollSpeed * speedMult;
		}
		cy += scrollSpeed * speedMult;
	}
}

function moveEnemy(enemy, delta)
{
	const targetAngle = AngleBetweenEnemyAndPlayer(enemy);
		const angleDifference = Math.atan2(
			Math.sin(targetAngle - enemy.facingDirection),
			Math.cos(targetAngle - enemy.facingDirection)
		);
		if (angleDifference !== 0) {
			const turnAmount = Math.min(
				Math.abs(angleDifference),
				enemy.turnSpeed * delta
			);
			enemy.facingDirection += Math.sign(angleDifference) * turnAmount;
		}
		enemy.facingDirection = Math.atan2(
			Math.sin(enemy.facingDirection),
			Math.cos(enemy.facingDirection)
		);
		enemy.x += Math.cos(enemy.facingDirection) * enemy.speed * delta;
		enemy.y += Math.sin(enemy.facingDirection) * enemy.speed * delta;

}

function removeEnemy(enemy) 
{
  enemyarraylist = enemyarraylist.filter((current) => current.id !== enemy.id);
  createExp(enemy.x, enemy.y, enemy.expValue);
}

function checkEnemyCollisionsWithPlayer(enemy)
{
	const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
	if (distance < player.size / 2 + enemy.size / 2)
	{
		enemyCollidesWithPlayer(enemy);
	}
}
let timeAtLastCollision = 0;
function enemyCollidesWithPlayer(enemy)
{
	if (enemy.immunityTimer > 0) return;

	if (framecount - timeAtLastCollision > 3)
	{
		bounceEnemyFromPlayer(enemy);
		bouncePlayerFromEnemy(enemy);
	}

	player.health = Math.max(0, player.health - enemy.damage);
	enemy.health -= 5;
	enemy.immunityTimer = 20;
	timeAtLastCollision = framecount;

	if (enemy.health <= 0)
	{
		removeEnemy(enemy);
	}
}
function bounceEnemyFromPlayer(enemy)
{
	impactFramesRemaining = impactDurationFrames;
	enemy.bounceAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
	enemy.bounceStepsLeft = 10;
	
	
}

function bouncePlayerFromEnemy(enemy)
{
	player.bounceAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
	player.bounceStepsLeft = 5;
}

function bounceEnemy(enemy)
{
	if (enemy.bounceStepsLeft > 1)
	{
		enemy.x += Math.cos(enemy.bounceAngle) * enemy.bounceStepsLeft;
		enemy.y += Math.sin(enemy.bounceAngle) * enemy.bounceStepsLeft;
		enemy.bounceStepsLeft--;
	}
	else 
	{
		return;
	}

}

function bouncePlayer()
{
	if (player.bounceStepsLeft > 1)
	{
		player.x += Math.cos(player.bounceAngle) * player.bounceStepsLeft;
		player.y += Math.sin(player.bounceAngle) * player.bounceStepsLeft;
		player.bounceStepsLeft--;
	}
	else
	{
		return;
	}
}
let expArrayList = [];
function createExp(x, y, value)
{
	const exp = 
	{
		x: x,
		y: y,
		value: value
	};
	expArrayList.push(exp);
	
}

function getDistanceFromExp(exp)
{
	return Math.hypot(player.x - exp.x, player.y - exp.y);
}

function findClosestEnemies(amount)
{
	let closestEnemy = null;
	let closestDistance = Infinity;

	for (const enemy of enemyarraylist)
	{
		const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
		if (distance < closestDistance)
		{
			closestDistance = distance;
			closestEnemy = enemy;
		}
	}

	return closestEnemy;
}

requestAnimationFrame(frame);
