// 声明所有 .css 文件为无类型模块（副作用导入）
declare module '*.css' {
  const content: string;
  export default content;
}
