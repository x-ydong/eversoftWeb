<template>
  <el-dialog
    :title="title"
    :visible.sync="formulasEditorVisable"
    width="60%"
    :before-close="handleClose"
  >
    <div class="content">
      <!-- 中间-左部 -->
      <div class="content-left">
        <!-- 策略选择 -->
        <div class="strategy-select">
          <div class="text">
            计价策略选择
          </div>
          <div class="select-list">
            <el-radio-group class="radio-group" v-model="strategy" @input="strategyChange">
              <el-radio label="1">{{ '印价=(起步价+干印数*千印价)*套数' }}</el-radio>
              <el-radio label="2">{{ '印价=(起步价+印数*印张价)*套数' }}</el-radio>
              <el-radio label="3">{{ '印价=印刷面积*印数*平方价' }}</el-radio>
            </el-radio-group>
          </div>
        </div>
        <!-- 设置编辑 -->
        <div class="settings">
          <el-tabs v-model="settingName" @tab-click="handleClick">
            <el-tab-pane label="起步价设置" name="startFare" />
            <el-tab-pane
              :label="strategy == '1' ? '千印数梯度设置' :
                strategy == '2' ? '印张价梯度设置' : '平方米梯度设置'"
              name="thousandPrint"
            />
            <el-tab-pane label="专色设置" name="spotColor" />
            <el-tab-pane label="联机工艺设置" name="onLineProcess" />
            <el-tab-pane label="其他设置" name="other" />
          </el-tabs>
          <!-- 起步价设置 -->
          <start-fare ref="startFare" :tabName="settingName" :strategy="strategy" />
          <!-- 千印数梯度设置 -->
          <thousand-print ref="thousandPrint" :tabName="settingName" :strategy="strategy" />
          <!-- 专色设置 -->
          <spot-color ref="spotColor" :tabName="settingName" />
          <!-- 联机工艺设置 -->
          <on-line-process ref="onLineProcess" :tabName="settingName" :strategy="strategy" />
          <!-- 其他设置 -->
          <other ref="otherSetting" :tabName="settingName"/>
        </div>
      </div>
      <!-- 中间-右部 -->
      <div class="content-right">
        <div class="process-parameter">
          <el-button
            v-for="(item, index) in processParameter"
            :key="index"
            :class="{ 'visited-item': currentItem === item }"
            class="item"
            type="info"
            plain
            @click="activeItem(item)"
          >{{ item }}</el-button>
        </div>
        <codemirror
          ref="codemirrorRef"
          v-model="formulas"
          :value="formulas"
          :options="options"
          class="code"
          @blur="onCmFocus"
        />
      </div>
    </div>
    <preview-settings
      ref="previewSet"
      :strategy="strategy"
      :isStartFare="isStartFare"
      :isGrads="isGrads"
      :isSpotColor="isSpotColor"
      :isOnLineProcess="isOnLineProcess"
      :isOther="isOther"
    />
    <div slot="footer" class="dialog-footer">
      <!-- <el-button type="text" @click="cancelSubmit">
        取消
      </el-button>
      <el-button type="primary" @click="submitFormulas">
        保存
      </el-button> -->
      <el-button :loading="saveLoading" type="primary" @click="saveFormulas">
        保存
      </el-button>
      <el-button :loading="generateFormulasLoading" type="primary" @click="generateFormulas">
        生成公式
      </el-button>
      <el-button type="primary" @click="preview">
        预览
      </el-button>
      <el-button @click="cancelSubmit">
        取消
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import 'codemirror/lib/codemirror.css'
import 'codemirror/theme/night.css'
import { codemirror } from 'vue-codemirror' // 一款功能爆炸的语法高亮插件
import startFare from './printModule/startFare.vue'
import thousandPrint from './printModule/thousandPrint.vue'
import SpotColor from './printModule/spotColor.vue'
import OnLineProcess from './printModule/onLineProcess.vue'
import other from './printModule/other.vue'
import PreviewSettings from './printModule/previewSettings.vue'
import crudProces from "@/api/base/process";
require('codemirror/mode/javascript/javascript.js')
export default {
  name: 'printEditor',
  components: {
    codemirror,
    startFare,
    thousandPrint,
    SpotColor,
    OnLineProcess,
    other,
    PreviewSettings,
  },
  props: {
    // eslint-disable-next-line vue/require-prop-types
    formulasData: {
      required: true
    },
    // 参数提示
    // eslint-disable-next-line vue/require-prop-types
    processParameter: {
      required: true,
      default: []
    }
  },
  data() {
    return {
      title: '',
      // 缓存所编辑公式的行列
      currentRow: {},
      currentColumn: {},
      formulasEditorVisable: false,
      formulas: '',
      options: {
        theme: 'night', // 配置主题时要先引入对应的css  主题参考 https://blog.csdn.net/qq_41694291/article/details/106429772
        mode: { name: 'javascript', json: true },
        lineNumbers: true
      },
      // 当前点击的item
      currentItem: '',
      // 编辑时光标点击的x轴位置
      cursorIdx: '',
      // 编辑时光标点击的y轴位置
      cursorIdy: '',
      // 计价策略选择
      strategy: '1',
      // 设置tab切换
      settingName: 'startFare',
      // 预览是否显示对应模块
      isStartFare: false,
      isGrads: false,
      isSpotColor: false,
      isOnLineProcess: false,
      isOther: false,
      // 公式类型
      formulaType: '',
      // 根据Id获取数据
      allData: {},
      // 生成公式按钮是否加载
      generateFormulasLoading: false,
      // 保存按钮是否加载
      saveLoading: false,
      // 最终公式
      finalFormulas: {},
    }
  },
  methods: {
    handleClose(done) {
      this.$confirm('当前公式未保存，确定退出？')
        .then(_ => {
          done()
        })
        .catch(_ => {})
    },
    // 计价策略选择变更
    strategyChange(val) {
      this.strategy = val;
    },
    // 根据Id获取数据并赋值
    initAllData() {
      let obj = {};
      let allData = JSON.parse(JSON.stringify(this.allData));
      this.finalFormulas = allData;
      let length = 0;
      // 计价策略赋值
      this.strategy = allData.strategy;
      // 编辑Tab赋值
      this.settingName = 'startFare';
      this.$nextTick(() => {
        // 起步价赋值
        this.$refs.startFare.openPreview(allData.processStart || {});
        // 梯度赋值
        length = allData.processGradients.length;
        if (allData.processGradients.length > 1) {
          obj.thousandNum = allData.processGradients[length - 1].endPrintCount;
          allData.processGradients.pop();
          obj.processGradients = allData.processGradients;
        } else if (allData.processGradients.length == 1)  {
          obj.thousandNum = 0;
          obj.processGradients = allData.processGradients;
        } else if (allData.processGradients.length < 1)  {
          obj.thousandNum = 0;
          obj.processGradients = [
            {
              beginPrintCount: 0,
              endPrintCount: 0,
              price: 0,
            }
          ]
        }
        this.$refs.thousandPrint.openPreview(obj);
        this.$refs.thousandPrint.gradientIds = [];
        // 专色设置赋值
        this.$refs.spotColor.openPreview(allData.processSpotcolor || {});
        // 联机工艺赋值
        if (allData.processOnlines.length > 0) {
          obj.processOnlines = allData.processOnlines
        } else {
          obj.processOnlines = [
            {
              workmanshipName: '',
              workmanship: '',
              price: 0,
            }
          ]
        }
        this.$refs.onLineProcess.openPreview(obj);
        this.$refs.onLineProcess.onlineIds = [];
        // 其他设置赋值
        let cuList = [];
        let proList = [];
        let paList = [];
        let arList = [];
        let printCoList = [];
        let paWeList = [];
        allData.processOthers.forEach(item => {
          if (item.classification == '客户') {
            cuList.push(item);
          }
          if (item.classification == '产品') {
            proList.push(item);
          }
          if (item.classification == '纸张') {
            let paObj = {
              classification: '纸张',
              id: item.id,
              multiple: item.multiple,
              paperType: {
                materialName: item.materialName,
                label: item.materialName,
                weight:  Number(item.weight),
                type: item.type,
              }
            }
            paList.push(paObj);
          }
          if (item.classification == '面积') {
            arList.push(item);
          }
          if (item.classification == '印色') {
            printCoList.push(item);
          }
          if (item.classification == '纸张克重') {
            paWeList.push(item);
          }
        })
        obj = {
          cuList: cuList,
          proList: proList,
          paList: paList,
          arList: arList,
          printCoList: printCoList,
          paWeList: paWeList,
        }
        this.$refs.otherSetting.openPreview(obj);
        this.$refs.otherSetting.otherIds = [];
      })
    },

    // 生成公式并提交
    async generateFormulas() {
      // 起步价设置页面无法设置公式
      if (this.settingName == 'startFare') {
        this.$message.warning('起步价设置页面无法生成公式!');
        return;
      }
      this.generateFormulasLoading = true;
      // 生成公式
      // 起步价设置数据获取
      let startFareData = JSON.parse(JSON.stringify(this.$refs.startFare.$data));
      // 梯度设置数据获取
      let thousandPrintData = JSON.parse(JSON.stringify(this.$refs.thousandPrint.$data));
      // 专色设置数据获取
      let spotColorData = JSON.parse(JSON.stringify(this.$refs.spotColor.$data));
      // 联机工艺设置数据获取
      let onLineProcessData = JSON.parse(JSON.stringify(this.$refs.onLineProcess.$data));
      // 其他设置数据获取
      let otherSettingData = JSON.parse(JSON.stringify(this.$refs.otherSetting.$data));
      // 起步价公式-常量
      // 起步价格
      let startFareFormulasPrice = `var a=${startFareData.startingPrice || 0};  //起步价价格`;
      // 基础印数
      let startFareFormulasNu = `var b=${startFareData.basicCount || 0};  //基础印数`;
      // 版费
      let startFareFormulasPlatePrice = `var c=(正面印色数+正面专色数+反面印色数+反面专色数)*${startFareData.editionFee || 0};  //版费`;
      // 梯度公式-常量
      // 千印价(印张价)(平方价)
      let thousandPrintFormulasPrice = "var d=0;  //千印价(印张价)(平方价)";
      // 基础印数
      let thousandPrintFormulasBasic = `var e=${thousandPrintData.thousandNum || 0};  //该${thousandPrintData.thousandNum}表示为不足${thousandPrintData.thousandNum}按${thousandPrintData.thousandNum}计`;
      // 专色公式-常量
      // 专色印价倍数
      let spotColorFormulasMul = `var f=${spotColorData.multiple || 0};  //专色印价倍数`;
      // 专色调色费
      let spotColorFormulasPrice = `var g=${spotColorData.cost || 0};  //专色调色费`;
      // 联机工艺-常量
      //联机工艺额外费用
      let onLineProcessFormulasPrice = 'var h=0;  //联机工艺额外费用';
      // 其他设置-常量
      //其他设置倍数变量，默认1
      let otherFormulasMul = 'var i=1; //其他设置倍数变量，默认1';
      // 联机工艺设置计算公式
      let onLineProcessListLength = onLineProcessData.processOnlines.length;
      let onLineProcessFormulas = '';
      onLineProcessData.processOnlines.forEach((item, index) => {
        if (onLineProcessListLength > 0 && onLineProcessListLength < 2  && (item.workmanshipName !='' || item.price != 0)) {
          onLineProcessFormulas = `if(联机工艺.indexOf("${item.workmanshipName || ''}")!=-1){` + '\n' +
              ` h=${item.price || 0}` + '\n' +
            `};` + '\n'
        } else if (onLineProcessListLength > 1) {
          if (index == 0) {
            onLineProcessFormulas = `if(联机工艺.indexOf("${item.workmanshipName || ''}")!=-1){` + '\n' +
              ` h=${item.price || 0}` + '\n' +
            `}`
          } else if (index < onLineProcessListLength - 1) {
            onLineProcessFormulas += `else if(联机工艺.indexOf("${item.workmanshipName || ''}")!=-1){` + '\n' +
             `  h=${item.price || 0}` + '\n' +
            `}`
          } else if (index == onLineProcessListLength - 1) {
            onLineProcessFormulas += `else if(联机工艺.indexOf("${item.workmanshipName || ''}")!=-1){` + '\n' +
              ` h=${item.price || 0}` + '\n' +
            `} else {` + '\n' +
              ` h=0` + '\n' +
            `};` + '\n'
          }
        }
      });
      // 其他设置计算公式
      // 客户公式计算
      let cuListLength = otherSettingData.cuList.length;
      let cuListFormulas = '';
      otherSettingData.cuList.forEach((item, index) => {
        if (cuListLength > 0 && cuListLength < 2 && (item.typeName !='' || item.multiple != 0)) {
          cuListFormulas = `if(客户类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
           ` i=${item.multiple || 0}` + '\n' +
          `};` + '\n'
        } else if (cuListLength > 1) {
          if (index == 0) {
            cuListFormulas = `if(客户类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index < cuListLength - 1) {
            cuListFormulas += `else if(客户类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == cuListLength - 1) {
            cuListFormulas += `else if(客户类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};` + '\n'
          }
        }
      })
      //产品公式计算
      let proListLength = otherSettingData.proList.length;
      let proListFormulas = '';
      otherSettingData.proList.forEach((item, index) => {
        if (proListLength > 0 && proListLength < 2 && (item.typeName != '' || item.multiple != 0) ) {
          proListFormulas = `if(产品类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
            ` i=${item.multiple || 0}`  + '\n' +
          `};` + '\n'
        } else if (proListLength > 1) {
          if (index == 0) {
            proListFormulas = `if(产品类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index < proListLength - 1) {
            proListFormulas += `else if(产品类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == proListLength - 1) {
            proListFormulas += `else if(产品类型.indexOf("${item.typeName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};`+'\n'
          }
        }
      })
      //纸张公式计算
      let paListLength = otherSettingData.paList.length;
      let paListFormulas = '';
      otherSettingData.paList.forEach((item, index) => {
        if (paListLength > 0 && paListLength < 2 && (item.paperType.materialName || item.multiple != 0) ) {
          paListFormulas = `if(纸张.indexOf("${item.paperType.materialName || ''}")!=-1){` + '\n' +
            ` i=${item.multiple || 0}` + '\n' +
          `};` + '\n'
        } else if (paListLength > 1) {
          if (index == 0) {
            paListFormulas = `if(纸张.indexOf("${item.paperType.materialName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index < paListLength - 1) {
            paListFormulas += `else if(纸张.indexOf("${item.paperType.materialName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == paListLength - 1) {
            paListFormulas += `else if(纸张.indexOf("${item.paperType.materialName || ''}")!=-1){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};` + '\n'
          }
        }
      })
      //面积公式计算
      let arListLength = otherSettingData.arList.length;
      let arListFormulas = '';
      otherSettingData.arList.forEach((item, index) => {
        if (arListLength > 0 && arListLength < 2 && (item.type !='' || item.time != '' || item.multiple != 0)) {
          arListFormulas = `if(面积${item.type || ''}"${item.time || ''}"){` + '\n' +
            ` i=${item.multiple || 0}` + '\n' +
          `};` + '\n'
        } else if (arListLength > 1) {
          if (index == 0) {
            arListFormulas = `if(面积${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index < arListLength - 1) {
            arListFormulas += `else if(面积${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == arListLength - 1) {
            arListFormulas += `else if(面积${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};` + '\n'
          }
        }
      })
      //印色公式计算
      let printCoListLength = otherSettingData.printCoList.length;
      let printCoListFormulas = '';
      otherSettingData.printCoList.forEach((item, index) => {
        if (printCoListLength > 0 && printCoListLength < 2 && (item.type !='' || item.time != '' || item.multiple != 0)) {
          printCoListFormulas = `if(印色${item.type || ''}"${item.time || ''}"){` + '\n' +
            ` i=${item.multiple || 0}` + '\n' +
          `};` + '\n'
        } else if (printCoListLength > 1) {
          if (index == 0) {
            printCoListFormulas = `if(印色${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index < printCoListLength - 1) {
            printCoListFormulas += `else if(印色${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == printCoListLength - 1) {
            printCoListFormulas += `else if(印色${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};` + '\n'
          }
        }
      })
      //纸张克重公式计算
      let paWeListLength = otherSettingData.paWeList.length;
      let paWeListFormulas = '';
      otherSettingData.paWeList.forEach((item, index) => {
        if (paWeListLength > 0 && paWeListLength < 2 && (item.type !='' || item.time != '' || item.multiple != 0)) {
          paWeListFormulas = `if(纸张克重${item.type || ''}"${item.time || ''}"){` + '\n' +
            ` i=${item.multiple || 0}` + '\n' +
          `}` + '\n'
        } else if (paWeListLength > 1) {
          if (index == 0) {
            paWeListFormulas = `if(纸张克重${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `};`
          } else if (index < paWeListLength - 1) {
            paWeListFormulas += `else if(纸张克重${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `}`
          } else if (index == paWeListLength - 1) {
            paWeListFormulas += `else if(纸张克重${item.type || ''}"${item.time || ''}"){` + '\n' +
              ` i=${item.multiple || 0}` + '\n' +
            `} else {` + '\n' +
              ` i=0` + '\n' +
            `};` + '\n'
          }
        }
      })
      // 公式整合后的最终公式
      let allFormulas = '';
      // 计算d值
      let calcD = '';
      let thousandPrintLength = thousandPrintData.processGradients.length;
      switch (this.strategy) {
        // 公式1
        case "1":
          // 公式1整合
          // 根据梯度设置计算
          thousandPrintData.processGradients.forEach((item, index) => {
            if (thousandPrintLength > 0 && thousandPrintLength < 2  && ((item.endPrintCount == 0 || item.endPrintCount == null) && i(tem.price == 0 || item.price == null))) {
              calcD = `if(上机小料数<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}`
            } else if (thousandPrintLength > 0 && thousandPrintLength < 2) {
              calcD = `if(上机小料数<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}else if(b<上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `}` + '\n' +
                `result=(a+d*Math.ceil((上机小料数-b)/e)/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*Math.ceil((上机小料数-b)/e))*套数*i  //公式说明【result=(起步价+版费+千印价费用+专色印价费用+专色调色费用)*套数*倍数`
            } else if (thousandPrintLength > 1) {
              if (index == 0) {
                calcD = `if(上机小料数<=b){` + '\n' +
                    ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                  `}else if(b<上机小料数<=${item.endPrintCount}){` + '\n' +
                    ` d=${item.price}+h` + '\n' +
                  `}`
              } else if(index > 0 && index < thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};`
              } else if(index == thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};` + '\n' +
                `result=(a+d*Math.ceil((上机小料数-b)/e)/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*Math.ceil((上机小料数-b)/e))*套数*i  //公式说明【result=(起步价+版费+千印价费用+专色印价费用+专色调色费用)*套数*倍数`
              }
            }
          })
          break;
        // 公式2
        case "2":
          // 公式2整合
          thousandPrintFormulasBasic = `var e=1 //该值表示为不足1000按1000计`
          // 根据梯度设置计算
          thousandPrintData.processGradients.forEach((item, index) => {
            if (thousandPrintLength > 0 && thousandPrintLength < 2  && ((item.endPrintCount == 0 || item.endPrintCount == null) && i(tem.price == 0 || item.price == null))) {
              calcD = `if(上机小料数<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}`
            } else if (thousandPrintLength > 0 && thousandPrintLength < 2) {
              calcD = `if(上机小料数<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}else if(b<上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `}` + '\n' +
                `result=(a+d*Math.ceil((上机小料数-b)/e)/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*Math.ceil((上机小料数-b)/e))*套数*i  //公式说明【result=(起步价+版费+千印价费用+专色印价费用+专色调色费用)*套数*倍数`
            } else if (thousandPrintLength > 1) {
              if (index == 0) {
                calcD = `if(上机小料数<=b){` + '\n' +
                    ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                  `}else if(b<上机小料数<=${item.endPrintCount}){` + '\n' +
                    ` d=${item.price}+h` + '\n' +
                  `}`
              } else if(index > 0 && index < thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};`
              } else if(index == thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};` + '\n' +
                `result=(a+d*Math.ceil((上机小料数-b)/e)/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*Math.ceil((上机小料数-b)/e))*套数*i  //公式说明【result=(起步价+版费+千印价费用+专色印价费用+专色调色费用)*套数*倍数`
              }
            }
          })
          break;
        // 公式3
        case "3":
          // 公式3整合
          // 根据梯度设置计算
          thousandPrintData.processGradients.forEach((item, index) => {
            if (thousandPrintLength > 0 && thousandPrintLength < 2  && ((item.endPrintCount == 0 || item.endPrintCount == null) && i(tem.price == 0 || item.price == null))) {
              calcD = `if(上机小料数*小料尺寸长*小料尺寸宽<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}`
            } else if (thousandPrintLength > 0 && thousandPrintLength < 2) {
              calcD = `if(上机小料数*小料尺寸长*小料尺寸宽<=b){` + '\n' +
                  ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                `}else if(b<上机小料数*小料尺寸长*小料尺寸宽<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `}` + '\n' +
                `result=(a+d*上机小料数*小料尺寸长*小料尺寸宽/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*上机小料数*小料尺寸长*小料尺寸宽)*套数*i`
            } else if (thousandPrintLength > 1) {
              if (index == 0) {
                calcD = `if(上机小料数*小料尺寸长*小料尺寸宽<=b){` + '\n' +
                    ` result=(a+c+a/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+ (正面专色数+反面专色数)*g)*套数*i  //公式说明【result=(起步价+版费+专色印价费用+专色调色费用)*套数*倍数` + '\n' +
                  `}else if(b<上机小料数*小料尺寸长*小料尺寸宽<=${item.endPrintCount}){` + '\n' +
                    ` d=${item.price}+h` + '\n' +
                  `}`
              } else if(index > 0 && index < thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数*小料尺寸长*小料尺寸宽<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};`
              } else if(index == thousandPrintLength - 1) {
                calcD += `else if(${item.beginPrintCount}<=上机小料数*小料尺寸长*小料尺寸宽<=${item.endPrintCount}){` + '\n' +
                  ` d=${item.price}+h` + '\n' +
                `};` + '\n' +
                `result=(a+d*上机小料数*小料尺寸长*小料尺寸宽/(正面印色数+反面印色数)*f*(正面专色数+反面专色数)+(正面专色数+反面专色数)*g +20*版数+d*上机小料数*小料尺寸长*小料尺寸宽)*套数*i`
              }
            }
          })
          break;
        default:
          break;
      }
      allFormulas = startFareFormulasPrice + '\n' + startFareFormulasNu + '\n' +
          startFareFormulasPlatePrice + '\n' + thousandPrintFormulasPrice + '\n' +
          thousandPrintFormulasBasic + '\n' + spotColorFormulasMul + '\n' + spotColorFormulasPrice + '\n' +
          onLineProcessFormulasPrice  + '\n'+ otherFormulasMul + '\n' + onLineProcessFormulas +
          cuListFormulas + proListFormulas + paListFormulas + arListFormulas +
          printCoListFormulas + paWeListFormulas + calcD;
      this.formulas = allFormulas;
      // this.formulas = this.formulas.replace(/\s+/g, "");
      // 提交公式
      // 起始list
      let processStart = JSON.parse(JSON.stringify(this.$refs.startFare.$data));
      processStart.id = this.allData.processStart? (this.allData.processStart.id || '') :'' ;
      // 梯度list
      let processGradients = JSON.parse(JSON.stringify(this.$refs.thousandPrint.$data.processGradients));
      let gradObj = {
        id: this.allData.processGradients.length > 0 ? (this.allData.processGradients[this.allData.processGradients.length - 1].id || '') : '' ,
        beginPrintCount: -1,
        endPrintCount: JSON.parse(JSON.stringify(this.$refs.thousandPrint.$data.thousandNum)),
        price: 1,
      };
      processGradients.push(gradObj);
      //梯度删除ID
      let gradientIds = thousandPrintData.gradientIds;
      // 专色list
      let processSpotcolor = JSON.parse(JSON.stringify(this.$refs.spotColor.$data));
      processSpotcolor.id = this.allData.processSpotcolor  ? (this.allData.processSpotcolor.id || '') : '' ;
      // 联机工艺list
      let processOnlines = JSON.parse(JSON.stringify(this.$refs.onLineProcess.$data.processOnlines));
      // 联机工艺删除ID
      let onlineIds = onLineProcessData.onlineIds;
      // 其他list
      let processOthers = [];
      // 客户List
      let otherCu = JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.cuList));
      // 产品List
      let otherPro = JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.proList));
      // 纸张List
      let otherPa= JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.paList));
      // 纸张list处理
      otherPa.forEach(item => {
        item = Object.assign(item, item.paperType);
        delete item.paperType;
      })
      // 面积List
      let otherAr= JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.arList));
      // 印色List
      let otherPrintCo= JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.printCoList));
      // 纸张克重List
      let otherPaWe= JSON.parse(JSON.stringify(this.$refs.otherSetting.$data.paWeList));
      processOthers = [...otherCu, ...otherPro, ...otherPa, ...otherAr, ...otherPrintCo, ...otherPaWe]
      // 其他删除ID
      let otherIds = otherSettingData.otherIds;
      const obj = {
        formula: this.formulas,
        processId: this.currentRow.id,
        processName: this.currentRow.name,
        type: this.formulaType,
        strategy: this.strategy,
        processStart,
        processGradients,
        processSpotcolor,
        processOnlines,
        processOthers,
        gradientIds,
        onlineIds,
        otherIds
      };
      this.finalFormulas = obj;
      this.generateFormulasLoading = false;
      this.$message.success("公式生成完毕!")
    },
    // 保存按钮
    async saveFormulas() {
      this.finalFormulas.formula = this.formulas;
      let res = await this.setFormulas(this.finalFormulas);
      if (res.success) {
        this.saveLoading = false;
        this.$message.success("保存成功！");
      } else {
        this.$message.error("保存失败！");
        this.saveLoading = false;
      }
    },
    // 提交编辑
    async setFormulas(obj) {
      const result = await crudProces.saveValuation(obj);
      return result;
    },

    // 取消公式编辑
    cancelSubmit() {
      this.formulasEditorVisable = false
    },
    // 预览
    preview() {
      // 判断各个模块是否设置
      // 起步价模块是否设置
      this.isStartFare = false;
      let startFareRef = this.$refs.startFare
      if (startFareRef.startingPrice != '0' || startFareRef.basicCount != '0' || startFareRef.editionFee != '0') {
        this.isStartFare = true
      }
      // 梯度模块是否设置
      this.isGrads = false;
      let thousandPrintRef = this.$refs.thousandPrint
      if (this.strategy == '1' && thousandPrintRef.thousandNum != 0) {
        this.isGrads = true;
      } else if (thousandPrintRef.processGradients.length > 1) {
        this.isGrads = true
      } else if (thousandPrintRef.processGradients[0].beginPrintCount != 0 || thousandPrintRef.processGradients[0].endPrintCount != 0 || thousandPrintRef.processGradients[0].price != 0) {
        this.isGrads = true
      }
      // 专色设置模块是否设置
      this.isSpotColor = false;
      let spotColorRef = this.$refs.spotColor
      if (spotColorRef.type == '1' && spotColorRef.multiple != 0) {
        this.isSpotColor = true;
      } else if (spotColorRef.type == '2' || spotColorRef.cost != 0) {
        this.isSpotColor = true
      }
      // 联机工艺设置模块是否设置
      this.isOnLineProcess = false;
      let onLineProcessrRef = this.$refs.onLineProcess
      if (onLineProcessrRef.processOnlines.length > 1) {
        this.isOnLineProcess = true;
      } else if (onLineProcessrRef.processOnlines[0].workmanshipName != '' || onLineProcessrRef.processOnlines[0].price != 0) {
        this.isOnLineProcess = true
      }
      // 其他设置模块是否设置
      this.isOther = false;
      let otherRef = this.$refs.otherSetting
      if (otherRef.cuList.length > 1 ||
          otherRef.proList.length > 1 ||
          otherRef.paList.length > 1 ||
          otherRef.arList.length > 1 ||
          otherRef.printCoList.length > 1 ||
          otherRef.paWeList.length > 1
      ) {
        this.isOther = true;
      } else if (
        otherRef.cuList[0].type != '' || otherRef.cuList[0].multiple != 0 ||
        otherRef.proList[0].type != '' || otherRef.proList[0].multiple != 0 ||
        otherRef.paList[0].paperType.materialName != '' || otherRef.paList[0].paperType.type != '' || otherRef.paList[0].multiple != 0 ||
        otherRef.arList[0].type != '' || otherRef.arList[0].time != '' || otherRef.arList[0].multiple != 0 ||
        otherRef.printCoList[0].type != '' || otherRef.printCoList[0].time != '' || otherRef.printCoList[0].multiple != 0 ||
        otherRef.paWeList[0].type != '' || otherRef.paWeList[0].time != '' || otherRef.paWeList[0].multiple != 0
      ) {
        this.isOther = true;
      }
      let startFare = this.$refs.startFare.$data;
      let thousandPrint = this.$refs.thousandPrint.$data;
      let spotColor = this.$refs.spotColor.$data;
      let onLineProcess = this.$refs.onLineProcess.$data;
      let otherSetting = this.$refs.otherSetting.$data;
      this.$refs.previewSet.startFareObj = startFare;
      this.$refs.previewSet.thousandPrintObj = thousandPrint;
      this.$refs.previewSet.spotColorObj = spotColor;
      this.$refs.previewSet.onLineProcessObj = onLineProcess;
      this.$refs.previewSet.otherObj = otherSetting;
      if (
        this.isStartFare ||
        this.isGrads ||
        this.isSpotColor ||
        this.isOnLineProcess ||
        this.isOther
      ) {
        this.$refs.previewSet.init();
      } else {
        this.$message.warning('您还未进行设置，请设置完成后预览!');
      }
    },

    // 第三个参数为工艺直接传递的公式标记
    initData(row, column) {
      // 保存当前行列对象
      this.currentRow = row
      this.currentColumn = column
      this.formulasEditorVisable = true
      this.formulasData === null ||
      this.formulasData === '' ||
      this.formulasData === undefined
        ? (this.formulas = ' ')
        : (this.formulas = this.formulasData.toString())
    },

    activeItem(item) {
      this.currentItem = item;
      let code = this.formulas.split(/\n+/); // 根据换行或者回车进行识别
      code.forEach((item, index) => { // 删除空项
        if (!item) {
          code.splice(index, 1);
        }
      })
      if (this.cursorIdx === '' && this.cursorIdy == '') {
        this.formulas = this.formulas + item
      } else if(this.cursorIdx === '') {
        code[this.cursorIdy] = code[this.cursorIdy] + item;
        this.formulas = code.join('\n');
      } else if(this.cursorIdy === '') {
        code[0] = code[0].slice(0, this.cursorIdx) +
          item +
          code[0].slice(this.cursorIdx);
        this.formulas = code.join('\n');
      } else {
        code[this.cursorIdy] = code[this.cursorIdy].slice(0, this.cursorIdx) +
          item +
          code[this.cursorIdy].slice(this.cursorIdx);
        this.formulas = code.join('\n');
      }
    },

    onCmFocus(p) {
      if (p.getCursor().sticky) {
        this.cursorIdy = p.getCursor().line;
        this.cursorIdx = p.getCursor().ch;
      }
    },
    // 设置Tab切换
    handleClick(val) {
      this.settingName = val.name;
      if (this.settingName == 'thousandPrint') {
        this.$refs.thousandPrint.initStartPrintNum(this.$refs.startFare.basicCount);
      }
    },
  }
}
</script>

<style lang="scss" scoped>
.content {
  display: flex;
  width: 100%;
  .content-left {
    width: 40%;
    display: flex;
    flex-direction: column;
    .text {
      margin-bottom: 10px;
      color: #1890ff;
    }
  }
  .content-right {
    width: 60%;
  }
}
.radio-group {
  label {
    margin-bottom: 10px
  }
}
::v-deep .el-tabs {
  margin-bottom: 0px;
}
::v-deep .el-tabs__item {
  padding: 0px 10px;
  font-size: 12px;
}
.settings {
  ::v-deep .el-input--small .el-input__inner {
    padding: 0 8px;
    height: 20px;
  }
  ::v-deep .el-input__icon{
    height: 44px;
    position: relative;
    top: -13px;
    right: -9px
  }
}
.process-parameter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 5px 0;
  .haha {
    color: black;
    &:visited {
      color: red;
    }
  }
  .item {
    width: 105px;
    margin: 0 5px 5px 0;
    background-color: #f9f9fb;
    padding: 6px 5px;
    border: 1px solid #cccc;
    border-radius: 5px;
    text-align: center;
    &:hover {
      color: black;
      font-weight: 700;
    }
    &.visited-item {
      color: black;
      font-weight: 700;
    }
  }
}
.dialog-footer {
  text-align: center;
}
</style>
