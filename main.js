const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const keys = new Set();
const camera = { x: 0 };
const player = {
	x: canvas.width / 2,
	y: canvas.height / 2,
	size: 32,
	speed: 220,
};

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
	context.fillStyle = "#e2c044";
	context.fillRect(
		player.x - player.size / 2,
		player.y - player.size / 2,
		player.size,
		player.size
        
	);
	context.fillStyle = "#ff0000";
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
}

let previousTime = 0;
let framecount = 0;
function frame(time) 
{
	const delta = Math.min((time - previousTime) / 1000, 0.05);
	previousTime = time;
    if (framecount % (60 - (framecount / 600)) === 0) spawnEnemy();
    framecount++;
	moveCamera();
    for (const enemy of enemyarraylist) 
    {
		moveEnemy(enemy, delta);
        for (const otherEnemy of enemyarraylist)
        {
            if (enemy.id !== otherEnemy.id)
            {
                pushEnemyAwayFromOtherEnemy(enemy, otherEnemy);
            }
        }
        
    }

	update(delta);
	draw();
	requestAnimationFrame(frame);
}

function spawnEnemy() {
	const size = 24;
	const spawnOffset = size / 2 + 8;
	const edge = Math.floor(Math.random() * 4);

	let x;
	let y;

	switch (edge) {
		case 0:
			x = -spawnOffset;
			y = Math.random() * canvas.height;
			break;
		case 1:
			x = canvas.width + spawnOffset;
			y = Math.random() * canvas.height;
			break;
		case 2:
			x = Math.random() * canvas.width;
			y = -spawnOffset;
			break;
		default:
			x = Math.random() * canvas.width;
			y = canvas.height + spawnOffset;
	}

	const enemy = {
		x,
		y,
		size,
		speed: 75,
		health: 10,
		turnSpeed: 1.75,
		facingDirection: 0,
		id: enemyCount++,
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
let scrollSpeed = 3;
function moveCamera()
{
	if (player.x  > canvas.width * (3/4))
	{
		player.x -= scrollSpeed;
		for (const enemy of enemyarraylist)
		{
			enemy.x -= scrollSpeed;
		}
	}
	if (player.x < canvas.width * (1/4))
	{
		player.x += scrollSpeed;
		for (const enemy of enemyarraylist)
		{
			enemy.x += scrollSpeed;
		}
	}
	if (player.y > canvas.height * (3/4))
	{
		player.y -= scrollSpeed;
		for (const enemy of enemyarraylist)
		{
			enemy.y -= scrollSpeed;
		}
	}
	if (player.y < canvas.height * (1/4))
	{
		player.y += scrollSpeed;
		for (const enemy of enemyarraylist)
		{
			enemy.y += scrollSpeed;
		}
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

requestAnimationFrame(frame);
