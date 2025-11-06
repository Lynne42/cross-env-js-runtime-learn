export async function performanceMeasure(name, fn) {
  const start = performance.now();
  await fn();
  const end = performance.now();
  console.log(`${name} 执行耗时: ${(end - start).toFixed(2)}ms`);
}