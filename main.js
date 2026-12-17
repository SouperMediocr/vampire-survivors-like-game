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
	weapon: 4,
};
const weapons = {
	weapon1: {
		name: "Pistol",
		damage: 5.5,
		fireInterval: 0.75,
		velocity: 7.5,
		accuracy: 0.05,
		randomSpread: 0,
		fireTimer: 0,
		lifetime: 90,
		shots: 1,
		pierce: 1,
		weaponType: "ranged",
	},
	weapon2: {
		name: "Shotgun",
		damage: 3,
		fireInterval: 1.5,
		velocity: 9,
		accuracy: 0.15,
		fireTimer: 0,
		lifetime: 60,
		shots: 5,
		pierce: 1,
		randomSpread: 0.2,
		weaponType: "ranged",
	},
	weapon3: {
		name: "Sword",
		damage: 9,
		fireInterval: 1.15,
		range: 100,
		fireTimer: 0,
		lifetime: 8,
		shots: 1,
		pierce: 999,
		weaponType: "melee",
		arcSize: 1.5,
	},
	weapon4: {
		name: "Minigun",
		damage: 1,
		fireInterval: 0.15,
		velocity: 12,
		accuracy: 0.01,
		fireTimer: 0,
		lifetime: 110,
		shots: 1,
		pierce: 1,
		randomSpread: 0.1,
		weaponType: "ranged",

	}
};

let enemyCount = 0;
let enemyarraylist = [];
let projectileArrayList = [];
const CellSize = 25;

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

	context.fillStyle = "#d1fb00ad";
	for (const projectile of projectileArrayList) 
		{
			context.beginPath();
			context.arc(projectile.x, projectile.y, 4, 0, Math.PI * 2);
			context.fill();
		}

	context.restore();

	
	for (const enemy of enemyarraylist) {
		const radius = enemy.size / 2;
		const indicatorSize = 11;

		context.beginPath();
		context.arc(enemy.x, enemy.y, radius, 0, Math.PI * 2);
		context.fillStyle = "#ffffff";
		if (framecount - enemy.timeSinceLastHit < 8)
		{
			context.fillStyle = "#ff0000";
		}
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
	for (const sword of meleeWeaponArrayList)
	{
		context.beginPath();
		context.moveTo(sword.x, sword.y);
		context.lineTo(sword.x2, sword.y2);
		context.lineWidth = 6;
		context.lineCap = "round";
		context.strokeStyle = "#f3f5cd";
		context.stroke();
	}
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
	for (const textEntity of textEntities) {
		context.save();
		context.font = `${textEntity.fontSize}px sans-serif`;
		context.fillStyle = textEntity.color;
		context.textAlign = "center";
		context.textBaseline = "middle";
		context.fillText(textEntity.text, textEntity.x, textEntity.y);
		context.restore();
		textEntity.duration -= 1;
		if (textEntity.duration <= 0) {
			textEntities.splice(textEntities.indexOf(textEntity), 1);
		}
	}
}





// Game Loop; this is where the game... loops. get it?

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
	if (framecount % 5)
	{
		recentCollisions--;
	}

	const spawnInterval = Math.max(1, 50 * (0.985 ** (framecount / 1800)));
	if (Math.random() * 100 > (0.99 ** (framecount / 1400)) * 100)
	{
		for (let i = 0; i < 2; i++)
		{
			spawnEnemy();
			framesUntilNextSpawn = spawnInterval;
		}
	}
	else
	{
		if (framesUntilNextSpawn <= 0)
		{
			spawnEnemy();
			framesUntilNextSpawn = spawnInterval;
		}
	}
	framesUntilNextSpawn--;

let cellMap = assignCellsToEnemies();

	checkFireCD(delta, cellMap);
	moveCamera();
	bouncePlayer(frameDt);

    for (const enemy of enemyarraylist) 
    {
		enemy.immunityTimer -= 1;
		if (enemy.immunityTimer < 0) enemy.immunityTimer = 0;
		checkEnemyCollisionsWithPlayer(enemy);
		moveEnemy(enemy, delta, cellMap);
		bounceEnemy(enemy, frameDt);
		const nearbyEnemiesList = findNearbyEnemies(enemy, cellMap);
        for (const otherEnemy of nearbyEnemiesList)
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
			moveProjectile(projectile, frameDt, cellMap);
		}
	}	

	for (const sword of meleeWeaponArrayList)
	{
		moveMeleeWeapon(sword, frameDt);
	}

	for (const textEntity of textEntities)
{
		textEntity.y -= 0.25;
	}

	update(delta);
	draw();
	requestAnimationFrame(frame);
}

function spawnEnemy() 
{
	let angle;
	let spawnAngle;
	const spawnRadius = 1000;
	if (enemyarraylist.length > 0 && Math.random() > (0.5 - (framecount / 100000)))
	{
		const selectedEnemy = enemyarraylist[Math.floor(Math.random() * enemyarraylist.length)];
		spawnAngle = AngleBetweenEnemyAndPlayer(selectedEnemy);
	}
	if (spawnAngle != null)
	{
		angle = spawnAngle + (Math.random() * 0.5 - 0.25);
	}
	else
	{
		angle = Math.random() * Math.PI * 2;
	}
	const x = player.x + (Math.cos(angle) * spawnRadius);
	const y = player.y + (Math.sin(angle) * spawnRadius);

	const enemy = 
	{
		x,
		y,
		size: 24,
		speed: Math.min(((Math.random() * 0.2) + 0.9) * (75 + (framecount ** 1.15 / 8000)), 500),
		health: 10 + (framecount ** 1.25 / 12000),
		damage: 10 + (framecount ** 1.25 / 15000),
		turnSpeed: 2.5,
		facingDirection: 0,
		id: enemyCount++,
		immunityTimer: 10,
		bounceAngle: 0,
		bounceStepsLeft: 0,
		expValue: 1 + (framecount / 2500),
		cellkeyX: null,
		cellkeyY: null,
		timeSinceLastHit: 0,
		targetScore: 0,
		isDead: false,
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
    if (distance === 0) {
        enemy.x += enemy.size;
        return;
    }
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
		for (const textEntity of textEntities)
		{
			textEntity.x -= scrollSpeed * speedMult;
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
		for (const textEntity of textEntities)
		{
			textEntity.x += scrollSpeed * speedMult;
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
		for (const textEntity of textEntities)
		{
			textEntity.y -= scrollSpeed * speedMult;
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
		for (const textEntity of textEntities)
		{
			textEntity.y += scrollSpeed * speedMult;
		}
		cy += scrollSpeed * speedMult;
	}
}

function moveEnemy(enemy, delta, cellMap)
{
	if (amountOfEnemiesInRange(enemy, 25, cellMap) > 6) return;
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
  if (enemy.isDead) return;
  enemy.isDead = true;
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

let recentCollisions = 0;
function bounceEnemyFromPlayer(enemy)
{
	recentCollisions++;
	impactFramesRemaining = Math.max(impactDurationFrames - (recentCollisions ** 2), 0);
	enemy.bounceAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
	enemy.bounceStepsLeft = 10;
	
	
}
function bounceEnemyFromProjectile(enemy, projectile, mult)
{
	enemy.bounceAngle = projectile.angle
	enemy.bounceStepsLeft = Math.max(5 * mult, 0);
}

function bounceEnemyFromMeleeWeapon(enemy, weapon)
{
	enemy.bounceAngle = weapon.angle + ((45 * (Math.PI / 180)) * swingDirection);
	enemy.bounceStepsLeft = 8;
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

function checkFireCD(delta, cellMap)
{
	const weapon = getWeapon();

	weapon.fireTimer += delta;
	let i = 0;
	while (weapon.fireTimer >= weapon.fireInterval)
	{
		i++
		weapon.fireTimer -= weapon.fireInterval
		const timesToShoot = weapon.shots - i;
		fireWeapon(weapon, cellMap, timesToShoot)
	}	
}
let distance = 0;

function fireWeapon(weapon, cellMap, timesToShoot)
{
	if (weapon.weaponType === "melee")
	{
		fireMeleeWeapon(weapon, cellMap);
		return;
	}
	
	for (let i = 0; i < (player.weapon === 4 ? Math.max(timesToShoot, 1) : weapon.shots); i++)
	{
		const enemyTargets = findClosestEnemies(15, 350);
		for (const enemy of enemyTargets)
		{
			enemy.targetScore = amountOfEnemiesInRange(enemy, 50, cellMap) - (Math.hypot(player.x - enemy.x, player.y - enemy.y) / 100);
		}
		const target = enemyTargets.sort((a, b) => b.targetScore - a.targetScore)[0];
		if (!target) return;
		distance = Math.hypot(player.x - target.x, player.y - target.y);
		const fireAngle = Math.atan2(target.y - player.y, target.x - player.x);
		let rand = Math.random() * 10;
		const projectile = 
		{
			angle: fireAngle + (Math.random() * weapon.randomSpread * 2 - weapon.randomSpread) + (weapon.accuracy * ((i + 1) % 2 === 0 ? -1 : 1) * Math.trunc((i + 1) / 2)),
			x: player.x + Math.cos(fireAngle) * (3 * rand),
			y: player.y + Math.sin(fireAngle) * (3 * rand),
			velocity: weapon.velocity,
			damage: (i === 0 ? weapon.damage : (player.weapon === 2 ? weapon.damage : weapon.damage * 0.66)),
			accuracy: weapon.accuracy,
			pierce: (i === 0 ? weapon.pierce : (player.weapon === 2 ? weapon.pierce : Math.ceil(weapon.pierce / 4))),
			lifetime: weapon.lifetime,
			enemiesHit: [],
			type: weapon.weaponType,
			cellKeyX: null,
			cellKeyY: null,
		}
	
	
		projectileArrayList.push(projectile);
	};
	
	
}
let playerMovementAngle;
let meleeWeaponArrayList = [];
let swingDirection = 1;
function fireMeleeWeapon(weapon, cellMap)
{
	const meleeRange = weapon.range * ((weapon.shots / 5) + 1);
	const enemyTargets = findClosestEnemies(15, meleeRange);
	for (const enemy of enemyTargets)
	{
		enemy.targetScore = Math.max(amountOfEnemiesInRange(enemy, 50, cellMap) - (Math.hypot(player.x - enemy.x, player.y - enemy.y) / 100), 0);
	}
	const target = enemyTargets.sort((a, b) => b.targetScore - a.targetScore)[0];
	if (!target) return;
	if (!target) return false;
	swingDirection *= -1;
	const arcSize = weapon.arcSize;
	const fireAngle = Math.atan2(target.y - player.y, target.x - player.x) - (swingDirection * arcSize / 2);
	const angleIncrease = weapon.arcSize / (weapon.lifetime * swingDirection)
	const sword = {
		angle: fireAngle,
		x: player.x + Math.cos(fireAngle) * 3,
		y: player.y + Math.sin(fireAngle) * 3,
		x2: player.x + Math.cos(fireAngle) * weapon.range,
		y2: player.y + Math.sin(fireAngle) * weapon.range,
		angleIncrease,
		framesTillNextFire: (60 * weapon.fireRate / (weapon.shots / 5)),
		velocity: weapon.velocity,
		range: weapon.range * ((weapon.shots / 5) + 1),
		damage: weapon.damage,
		pierce: weapon.pierce,
		lifetime: weapon.lifetime,
		enemiesHit: [],
		cellKeyX: null,
		cellKeyY: null,
		type: getWeapon().weaponType,
	}
	meleeWeaponArrayList.push(sword);
	return true;
}

function moveProjectile(projectile, frameDt, cellMap)
{
	if (projectile.type === "melee")
	{
		moveMeleeWeapon(projectile, frameDt);
		return;
	}
	projectile.x += Math.cos(projectile.angle) * projectile.velocity * frameDt;
	projectile.y += Math.sin(projectile.angle) * projectile.velocity * frameDt;
	projectile.lifetime -= frameDt;
	if (projectile.lifetime <= 0)
	{
		projectileArrayList.splice(projectileArrayList.indexOf(projectile), 1);
		return;
	}
	const enemiesInRange = findNearbyEnemies(projectile, cellMap);
	for (const enemy of enemiesInRange)
	{
		if (enemy.isDead) continue;
		if (Math.hypot(projectile.x - enemy.x, projectile.y - enemy.y) < enemy.size - 2)
		{
			if (projectile.enemiesHit.includes(enemy)) continue;
			projectile.enemiesHit.push(enemy);
			projectile.pierce -= 1;
			if (projectile.pierce < 0)
			{
				projectileArrayList.splice(projectileArrayList.indexOf(projectile), 1);
			}
			damageEnemy(enemy, projectile);
			return;
		}
	}
}

function moveMeleeWeapon(weapon, frameDt)
{
	weapon.angle += weapon.angleIncrease * frameDt;
	weapon.x = player.x + Math.cos(weapon.angle) * 3;
	weapon.y = player.y + Math.sin(weapon.angle) * 3;
	weapon.x2 = player.x + Math.cos(weapon.angle) * weapon.range;
	weapon.y2 = player.y + Math.sin(weapon.angle) * weapon.range;
	weapon.lifetime -= frameDt;
	if (weapon.lifetime <= 0)
	{
		meleeWeaponArrayList.splice(meleeWeaponArrayList.indexOf(weapon), 1);
		return;
	}
	
	const segmentX = weapon.x2 - weapon.x;
	const segmentY = weapon.y2 - weapon.y;
	const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
	for (const enemy of enemyarraylist)
	{
		if (enemy.isDead) continue;
		if (weapon.enemiesHit.includes(enemy)) continue;

		const projection = Math.max(0, Math.min(1,
			((enemy.x - weapon.x) * segmentX + (enemy.y - weapon.y) * segmentY)
				/ segmentLengthSquared
		));
		const closestX = weapon.x + projection * segmentX;
		const closestY = weapon.y + projection * segmentY;
		const distanceToBlade = Math.hypot(enemy.x - closestX, enemy.y - closestY);
		if (distanceToBlade > enemy.size / 2 + 3) continue;

		weapon.enemiesHit.push(enemy);
		damageEnemy(enemy, weapon);

	}
}

function checkLevelUp()
{
	if (player.exp >= player.maxExp)
	{
		player.exp = 0;
		player.level +=1;
		player.maxExp *= 1.15;
		
		
		let LPM;
		if (player.level % 3 === 0)
		{
			LPM = Math.random() + 0.75;
			if (LPM > 1.25)
				{
					getWeapon().pierce += 1;
					createTextEntity("Pierce +1", player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18);
				} 
		}
		else if (player.level % 5 === 0)
		{
			LPM = Math.random() + 1;
			if (LPM > 1.25)
				{
					getWeapon().shots += 1
					createTextEntity("Shots +1", player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18);
				} 
		}
		else
		{
			LPM = Math.random() + 0.5;
		}

		if (player.level / 5 > getWeapon().shots && LPM > 1.45)
		{
			getWeapon().shots += 1;
			createTextEntity("Shots +1", player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18);
		}
		let amt = 0;
		switch (Math.floor((Math.random() * 3) + 1))
		{
			case 1:
				amt = Math.ceil(10 * LPM * (player.maxHealth / 100));
				player.maxHealth += amt;
				createTextEntity("Health +" + amt.toFixed(2), player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18, amt);
				break;
			case 2:
				amt = (0.05 + (LPM / 15));
				getWeapon().fireInterval *= (0.95 - (LPM / 15));
				createTextEntity("Fire Rate x" + amt.toFixed(2), player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18, amt);
				break;
			case 3:
				amt = (1.05 + (LPM / 15));
				getWeapon().damage *= (1.05 + (LPM / 15));
				createTextEntity("Damage x" + amt.toFixed(2), player.x, player.y - (20 * (textEntities.length + 1)), 90, "#bbbbbb", 18, amt);
				break;
		}
		player.health += (player.maxHealth * 0.25);
		if (player.health > player.maxHealth) 
		{
			player.health = player.maxHealth;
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

function amountOfEnemiesInRange(enemy, range, cellMap)
{
	let i = 0;
	for (const otherEnemy of findNearbyEnemies(enemy, cellMap, range))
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
	framecount += 150000;
}

function assignCellsToEnemies()
{
	const cellMap = new Map();
	for (const enemy of enemyarraylist)
	{
		enemy.cellKeyX = Math.floor(enemy.x / CellSize);
		enemy.cellKeyY = Math.floor(enemy.y / CellSize);
		const cellKey = `${enemy.cellKeyX},${enemy.cellKeyY}`;
		if (!cellMap.has(cellKey))
		{
			cellMap.set(cellKey, []);
		}
		cellMap.get(cellKey).push(enemy);
	}
	
	return cellMap;
}

function findNearbyEnemies(enemyOrProjectile, cellMap)
{
	const nearbyEnemies = [];
	const cellX = Math.floor(enemyOrProjectile.x / CellSize);
	const cellY = Math.floor(enemyOrProjectile.y / CellSize);
	const cellRange = 1
	for (let x = cellX - cellRange; x <= cellX + cellRange; x++)
	{
		for (let y = cellY - cellRange; y <= cellY + cellRange; y++)
		{
			const enemiesInCell = cellMap.get(`${x},${y}`);
			if (enemiesInCell) nearbyEnemies.push(...enemiesInCell);
		}
	}
	return nearbyEnemies;
}
let textEntities = [];
function createTextEntity(text, x, y, duration, color, fontSize, amt)
{
	for (const textbox of textEntities)
	{
		if (Math.hypot(textbox.x - x, textbox.y - y) < 30)
		{
			if (lettersOnly(text) == lettersOnly(textbox.text))
			{
				textbox.amt += amt;
				textbox.duration = duration;
				textbox.text = lettersOnly(textbox.text) + textbox.amt.toFixed(2);
				return;
			}
		}
		
	}
	const textEntity = {
		text: text,
		x: x,
		y: y,
		duration: duration,
		color: color || "#ffffff",
		fontSize: fontSize || 16,
		amt: amt,
	};
	textEntities.push(textEntity);
}

function damageEnemy(enemy, weapon)
{
	enemy.health -= weapon.damage;
	enemy.timeSinceLastHit = framecount;
	createTextEntity(`${weapon.damage.toFixed(2)}`, enemy.x, enemy.y, 30, "#eea153", 12, weapon.damage);
	if (enemy.health <= 0)
	{
		removeEnemy(enemy);
	}
	else
	{
		if (weapon.type == "melee")
		{
			bounceEnemyFromMeleeWeapon(enemy, weapon);
		}
		else if (weapon.type == "ranged")
		{
			bounceEnemyFromProjectile(enemy, weapon, (weapon.name === "minigun" ? 0.2 : 1));
		}
	}

}

function lettersOnly(text) 
{
    return text.replace(/[^\p{L}]/gu, "");
}

requestAnimationFrame(frame);
