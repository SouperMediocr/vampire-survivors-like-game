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
	speed: 225,
	maxHealth: 100,
	health: 100,
	maxExp: 15,
	exp: 0,
	level: 1,
	weapon: 1,
};
const weapons = {
	weapon1: {
		name: "Pistol",
		damage: 5.5,
		fireRate: 0.75,
		velocity: 7.5,
		accuracy: 0.05,
		framesTillNextFire: (60 * 0.75),
		lifetime: 90,
		shots: 1,
		pierce: 1,
	},
};

let enemyCount = 0;
let enemyarraylist = [];
let projectileArrayList = [];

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
	if (event.code === "Space") {
		testingLevelUp();
	}
	if (event.code === "KeyL") {
		setFrameCountHigh();
	}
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

	context.fillStyle = "#d2fb00";
	for (const projectile of projectileArrayList) 
		{
			context.beginPath();
			context.arc(projectile.x, projectile.y, 4, 0, Math.PI * 2);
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
	const expBarWidth = Math.min(250, Math.max(0, canvas.width - 40));
	const expBarHeight = 15;
	const expBarX = Math.floor((canvas.width - expBarWidth) / 2);
	const expBarY = 40;
	const expBarBorderWidth = 1;
	const expRatio = Math.max(0, Math.min(1, player.exp / player.maxExp));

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
	context.fillStyle = "#ffffff";
	context.fillRect(expBarX, expBarY, expBarWidth, expBarHeight);
	context.fillStyle = "#1d0461";
	context.fillRect(
		expBarX + expBarBorderWidth,
		expBarY + expBarBorderWidth,
		Math.max(0, expBarWidth - expBarBorderWidth * 2),
		expBarHeight - expBarBorderWidth * 2

	);
	context.fillStyle = "#264ed2";
	context.fillRect(
		expBarX + expBarBorderWidth,
		expBarY + expBarBorderWidth,
		Math.max(0, expBarWidth - expBarBorderWidth * 2) * expRatio,
		expBarHeight - expBarBorderWidth * 2
	);
	context.fillStyle = "#ffffff";
	context.font = "14px sans-serif";
	context.textAlign = "center";
	context.textBaseline = "middle";
	context.fillText(
		`Level: ${player.level}`,
		canvas.width / 2,
		(expBarY + expBarHeight / 2) + 1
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
	const frameDt = delta * 60;
	previousTime = time;
    framecount++;

	const spawnInterval = Math.max(1, 45 - framecount / 380);
	if (framesUntilNextSpawn <= 0) {
		spawnEnemy();
		framesUntilNextSpawn = spawnInterval;
	}
	framesUntilNextSpawn--;

	checkFireCD(delta);
	moveCamera();
	bouncePlayer(frameDt);

	let cellMap = assignCellsToEnemies();

    for (const enemy of enemyarraylist) 
    {
		enemy.immunityTimer -= 1;
		if (enemy.immunityTimer < 0) enemy.immunityTimer = 0;
		checkEnemyCollisionsWithPlayer(enemy);
		moveEnemy(enemy, delta);
		bounceEnemy(enemy, frameDt);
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
			checkLevelUp();
			expArrayList.splice(expArrayList.indexOf(exp), 1);
		}
	}

	for (const projectile of projectileArrayList)
	{
		if (projectile != null)
		{
			moveProjectile(projectile, frameDt);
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
		speed: 75 + (framecount ** 1.15 / 10000),
		health: 10 + (framecount ** 1.15 / 10000),
		damage: 5 + (framecount ** 1.15 / 24000),
		turnSpeed: 2.5,
		facingDirection: 0,
		id: enemyCount++,
		immunityTimer: 10,
		bounceAngle: 0,
		bounceStepsLeft: 0,
		expValue: 1 + (framecount / 3000),
		cellkey: null,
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
let bounds = 1/3;
let bounds2 = 2/3;
function moveCamera()
{
	if (player.x  > canvas.width * (bounds2))
	{
		const speedMult = ((player.x - (canvas.width * (bounds2))) / 10);
		player.x -= scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.x -= scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.x -= scrollSpeed * speedMult;
		}
		for (const projectile of projectileArrayList)
		{
			projectile.x -= scrollSpeed * speedMult;
		}
		cx += scrollSpeed * speedMult;
	}
	if (player.x < canvas.width * (bounds))
	{
		const speedMult = ((canvas.width * (bounds)) - player.x) / 10;
		player.x += scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.x += scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.x += scrollSpeed * speedMult;
		}
		for (const projectile of projectileArrayList)
		{
			projectile.x += scrollSpeed * speedMult;
		}
		cx -= scrollSpeed * speedMult;
	}
	if (player.y > canvas.height * (bounds2))
	{
		const speedMult = ((player.y - (canvas.height * (bounds2))) / 10);
		player.y -= scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.y -= scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.y -= scrollSpeed * speedMult;
		}
		for (const projectile of projectileArrayList)
		{
			projectile.y -= scrollSpeed * speedMult;
		}
		cy -= scrollSpeed * speedMult;
	}
	if (player.y < canvas.height * (bounds))
	{
		const speedMult = ((canvas.height * (bounds)) - player.y) / 10;
		player.y += scrollSpeed * speedMult;
		for (const enemy of enemyarraylist)
		{
			enemy.y += scrollSpeed * speedMult;
		}
		for (const exp of expArrayList)
		{
			exp.y += scrollSpeed * speedMult;
		}
		for (const projectile of projectileArrayList)
		{
			projectile.y += scrollSpeed * speedMult;
		}
		cy += scrollSpeed * speedMult;
	}
}

function moveEnemy(enemy, delta)
{
	if (amountOfEnemiesInRange(enemy, 25) > 6) return;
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
function bounceEnemyFromProjectile(enemy, projectile)
{
	impactFramesRemaining = 0;
	enemy.bounceAngle = projectile.angle
	enemy.bounceStepsLeft = 5;
}


function bouncePlayerFromEnemy(enemy)
{
	player.bounceAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
	player.bounceStepsLeft = 5;
}

function bounceEnemy(enemy, frameDt)
{
	if (enemy.bounceStepsLeft > 1)
	{
		enemy.x += Math.cos(enemy.bounceAngle) * enemy.bounceStepsLeft * frameDt;
		enemy.y += Math.sin(enemy.bounceAngle) * enemy.bounceStepsLeft * frameDt;
		enemy.bounceStepsLeft--;
	}
	else 
	{
		return;
	}

}

function bouncePlayer(frameDt)
{
	if (player.bounceStepsLeft > 1)
	{
		player.x += Math.cos(player.bounceAngle) * player.bounceStepsLeft * frameDt;
		player.y += Math.sin(player.bounceAngle) * player.bounceStepsLeft * frameDt;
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

function findClosestEnemies(amount, maxDistance = Infinity)
{
	if (!Number.isInteger(amount) || amount <= 0) return [];

	return enemyarraylist
		.map((enemy) => ({
			enemy,
			distance: Math.hypot(player.x - enemy.x, player.y - enemy.y),
		}))
		.filter(({ distance }) => distance <= maxDistance)
		.sort((a, b) => a.distance - b.distance)
		.slice(0, amount)
		.map(({ enemy }) => enemy);
}

function getWeapon()
{
	return weapons["weapon" + player.weapon];
}

function checkFireCD(delta)
{
	const weapon = getWeapon();
	if (!weapon) return;

	if (weapon.framesTillNextFire > 0)
	{
		weapon.framesTillNextFire--;
	}
	else
	{
		weapon.framesTillNextFire = 60 * weapon.fireRate;
		fireWeapon(weapon);
	}
}
let distance = 0;
function fireWeapon(weapon)
{
	for (let i = 0; i < weapon.shots; i++)
	{
		const target = findClosestEnemies(1, 350)[0];
		if (!target) return;
		distance = Math.hypot(player.x - target.x, player.y - target.y);
		const travelTime = distance / (weapon.velocity * 60);
		const predictedTargetX = target.x + Math.cos(target.facingDirection) * target.speed * travelTime;
		const predictedTargetY = target.y + Math.sin(target.facingDirection) * target.speed * travelTime;
		const fireAngle = Math.atan2(predictedTargetY - player.y, predictedTargetX - player.x);
		const projectile = 
		{
			angle: fireAngle + (weapon.accuracy * ((i + 1) % 2 === 0 ? -1 : 1) * Math.trunc((i + 1) / 2)),
			x: player.x + Math.cos(fireAngle) * 3,
			y: player.y + Math.sin(fireAngle) * 3,
			velocity: weapon.velocity,
			damage: (i === 0 ? weapon.damage : weapon.damage * 0.33),
			accuracy: weapon.accuracy,
			pierce: (i === 0 ? weapon.pierce : 1),
			lifetime: weapon.lifetime,
			enemiesHit: [],
		}
	
	
		projectileArrayList.push(projectile);
	};
	
	
}

function moveProjectile(projectile, frameDt)
{
	projectile.x += Math.cos(projectile.angle) * projectile.velocity * frameDt;
	projectile.y += Math.sin(projectile.angle) * projectile.velocity * frameDt;
	projectile.lifetime -= frameDt;
	if (projectile.lifetime <= 0)
	{
		projectileArrayList.splice(projectileArrayList.indexOf(projectile), 1);
		return;
	}
	
	for (const enemy of enemyarraylist)
	{
		if (Math.hypot(projectile.x - enemy.x, projectile.y - enemy.y) < enemy.size - 2)
		{
			if (projectile.enemiesHit.includes(enemy)) return;
			projectile.enemiesHit.push(enemy);
			enemy.health -= projectile.damage;
			bounceEnemyFromProjectile(enemy, projectile);
			projectile.pierce -= 1;
			if (projectile.pierce < 0)
			{
				projectileArrayList.splice(projectileArrayList.indexOf(projectile), 1);
			}

			if (enemy.health <= 0)
			{
				removeEnemy(enemy);
			}
			
			return;
		}
	}
}

function checkLevelUp()
{
	if (player.exp >= player.maxExp)
	{
		player.exp = 0;
		player.level +=1;
		player.maxExp *= 1.25;
		player.maxHealth += 10;
		player.health += (player.maxHealth * 0.25);
		if (player.health > player.maxHealth) 
		{
			player.health = player.maxHealth;
		}
		getWeapon().fireRate *= 0.95;
		getWeapon().damage *= 1.05;
		
		if (player.level % 5 === 0)
			{
				getWeapon().shots += 1;
			}
		if (player.level % 3 === 0)
		{
			getWeapon().pierce +=1;
		}
		
	}
	else
	{
		return;
	}
}
function testingLevelUp()
{
	player.exp = player.maxExp;
	checkLevelUp();
}

function amountOfEnemiesInRange(enemy, range)
{
	let i = 0;
	for (const otherEnemy of enemyarraylist)
	{
		if (enemy.id !== otherEnemy.id)
		{
			const distance = Math.hypot(enemy.x - otherEnemy.x, enemy.y - otherEnemy.y);
			if (distance <= range)
			{
				i++;
			}
		}
	}
	return i;
}

function setFrameCountHigh()
{
	framecount = 150000;
}

function assignCellsToEnemies()
{
	const cellMap = new Map()
	{
		for (const enemy of enemyarraylist)
		{
			const cellKey = "X" + Math.floor(enemy.x / 25) + "Y" + Math.floor(enemy.y / 25);
			if (!cellMap.has(cellKey)) 
			{
				cellMap.set(cellKey, []);
			}
			cellMap.get(cellKey).push(enemy);
			enemy.cellKey = cellKey;
		}
	}
	return cellMap;
}

requestAnimationFrame(frame);
