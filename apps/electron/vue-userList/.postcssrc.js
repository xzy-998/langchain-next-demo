// // /**
// //  * PostCSS 配置文件
// //  * px自动转换rem文件
// //  */ 

// //  module.exports = {
// //     // 配置要使用的 PostCSS 插件
// //     plugins: {
// //         // 配置使用 autoprefixer 插件
// //         // 作用：生成浏览器 CSS 样式规则前缀
// //         // VueCLI 内部已经配置了 autoprefixer 插件
// //         // 所以又配置了一次，所以产生冲突了
// //         // 'autoprefixer': { // autoprefixer 插件的配置
// //         //   // 配置要兼容到的环境信息
// //         //   browsers: ['Android >= 4.0', 'iOS >= 8']
// //         // },

// //         // 配置使用 postcss-pxtorem 插件
// //         // 作用：把 px 转为 rem
// //         'postcss-pxtorem': {
// //             // lib-flexible 的 REM 适配方案：把一行分为 10 份，每份就是十分之一
// //             // 所以 rootValue 应该设置为你的设计稿宽度的十分之一
// //             // 我们的设计稿是 750，所以应该设置为 750 / 10 = 75
// //             // 但是 Vant 建议设置为 37.5，为什么？因为 Vant 是基于 375 写的
// //             // 所以必须设置为 37.5，唯一的缺点就是使用我们设计稿的尺寸都必须 / 2
// //             // 有没有更好的办法？
// //             //   如果是 Vant 的样式，就按照 37.5 来转换
// //             //   如果是 我们自己 的样式，就按照 75 来转换
// //             // 通过查阅文档，我们发现 rootValue 支持两种类型：
// //             //    数字：固定的数值
// //             //    函数：可以动态处理返回
// //             //          postcss-pxtorem 处理每个 CSS 文件的时候都会来调用这个函数
// //             //          它会把被处理的 CSS 文件相关的信息通过参数传递给该函数
// //             // file ： vant-button.css
// //             // file :  login.vue
// //             // mediaQuery: false, //媒体查询( @media screen 之类的)中不生效
// //             // minPixelValue: 12, //px小于12的不会被转换
// //             // unitPrecision: 5, //保留rem小数点多少位
// //             // selectorBlackList: [''],  //则是一个对css选择器进行过滤的数组，比如你设置为['fs']，那例如fs-xl类名，里面有关px的样式将不被转换，这里也支持正则写法。
// //             rootValue({ file }) {
// //                 return file.indexOf('vant') !== -1 ? 37.5 : 75
// //             },

// //             // rootValue: 75,

// //             // 配置要转换的 CSS 属性
// //             // * 表示所有
// //             propList: ['*']
// //         }
// //     }
// // }

// /**
//  * PostCSS 配置文件
//  */

// module.exports = {
//   // 配置要使用的 PostCSS 插件
//   plugins: {

//     // 配置使用 postcss-pxtorem 插件
//     // 作用：把 px 转为 rem
//     'postcss-pxtorem': {
//       mediaQuery: false, //媒体查询( @media screen 之类的)中不生效
//       // minPixelValue: 12, //px小于12的不会被转换
//       // unitPrecision: 5, //保留rem小数点多少位
//       // selectorBlackList: [''],  //则是一个对css选择器进行过滤的数组，比如你设置为['fs']，那例如fs-xl类名，里面有关px的样式将不被转换，这里也支持正则写法。

//       rootValue ({ file }) {
//         console.log(file);
//         const fs = require('fs');
//         const postcss = require('postcss');
//         const css = require('css');
//         function getPageWidthFromCSS (cssContent) {
//           // 使用 postcss 解析 CSS
//           const parsedCSS = postcss.parse(cssContent);

//           let pageWidth = null;

//           // 遍历解析后的 CSS 树
//           parsedCSS.walkRules(rule => {
//             // console.log(rule,rule.selector,'>>>>>>>>>>');
//             // 检查是否包含页面宽度的定义
//             if (rule.selector === ':root' || rule.selector.indexOf('body') !== -1) {
//               rule.walkDecls(decl => {
//                 console.log('-000000000000000000000',decl.prop);
//                 console.log('-?????????',decl.value);
//                 if (decl.prop === 'width') {
                  
//                   pageWidth = parseInt(decl.value, 10); // 提取页面宽度的数值
//                 }
//               });
//             }
//           });

//           return pageWidth;
//         }

//         // 使用 fs 读取 CSS 文件
//         const cssContent = fs.readFileSync('./src/assets/all.css', 'utf8');
//         // 获取页面宽度
//         const pageWidth = getPageWidthFromCSS(cssContent);

//         console.log('页面宽度为:', pageWidth);
//         return 192
//       },
//       // 如发现像素值不对，请先自查浏览器显示宽度，此为自适配
//       // 配置要转换的 CSS 属性
//       // * 表示所有
//       propList: ['*']
//     }
//   }
// }