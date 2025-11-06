import fs from 'node:fs/promises';
import path from 'node:path';

// 根据路径读取文件
const loadFileByPath = async (pathname) => {
    try {
        const data = await fs.readFile(pathname, { encoding: 'utf8' });
        return data
    } catch (err) {
        throw new Error(err)
    }
}

// 写入文件
const writeFileByPath = async (pathname, fileData) => {
    try {
        return await fs.writeFile(pathname, fileData);
    } catch (err) {
        throw new Error(err)
    }
}

// csv文件转义
function escapeCSV(value) {
  if (value === null || value === undefined) return '';

  // 转成字符串类型（支持数字、布尔、URL 对象等）
  let str = String(value);

  // 如果包含以下任意字符，则加双引号
  // 逗号、双引号、换行(\n, \r)、制表符、分号、反斜杠、前后空格
  if (/[",\r\n\t;\\]|^\s|\s$/.test(str)) {
    str = '"' + str.replace(/"/g, '""') + '"';
  }

  return str;
}


// node.js
export const nodeStartMain = async () => {
    const rootPath = process.cwd()
    const pathname = path.join(rootPath, 'src', './assets/tabme_backup.json')
    console.log(pathname)
    try {
        const data = await loadFileByPath(pathname);
        const dataJson = JSON.parse(data).spaces.map(item => ({
            title: item.title,
            folders: item.folders,
        }));

        // 提取group + title + url
        let result = [];
        dataJson.forEach(group => {
            group.folders.forEach(fold => {
                const groupData = fold.items.map(item => ({
                    title: item.title,
                    url: item.url,
                    name: fold.title,
                    group: group.title,
                }))
                result = [...result, ...groupData]
            })
        })

        // 将结果数组保存为csv文件
        const header = ["Group", "Title", "URL", "Name"]
        const body = result.map(item => (`${escapeCSV(item.group)}, ${escapeCSV(item.title)}, ${escapeCSV(item.url)}, ${item.name}`))
        const csvData = [header.join(','), ...body].join('\n')

        try {
            const writePath = path.join(rootPath, 'src/outdir', '/tabme_backup.csv')
            const resultCsvData = await writeFileByPath(writePath, csvData)

            console.log(111, resultCsvData)

        } catch (error) {
            console.log(error)
        }


    } catch (error) {

    }
}

