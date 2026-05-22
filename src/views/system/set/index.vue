<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="排产设置" name="first">
        <psls ref="psls" />
      </el-tab-pane>
      <el-tab-pane label="MES设置" name="second">
        <el-form
          ref="otherSetForm"
          :model="otherSet"
          :rules="rules"
          label-width="210px"
          class="otherset-Form"
        >
          <el-card>
            <el-row type="flex" justify="space-around">
              <el-col :span="6">
                <el-form-item label="到岗报工">
                  <el-switch
                    v-model="otherSet.reportWork.value2"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="reportWorkChange"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="一键报工">
                  <el-switch
                    v-model="otherSet.oneKeyReportWork.value2"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="oneKeyReportWorkChange"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="字段提示">
                  <el-switch
                    v-model="showTip"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="valChange"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item label="工艺路线顺序报工">
                  <el-switch
                    v-model="otherSet.workFinishSort.value2"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="workFinishSortChange"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="成品质检流程">
                  <el-switch
                    v-model="otherSet.produceQcFlow.value2"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="produceQcFlowChange"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item label="档案名称自动赋值">
                  <el-switch
                    v-model="otherSet.archiveCusCode.value2"
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    @change="archiveCusCodeChange"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="工单完成后,将自动创建档案信息"
                  placement="top"
                >
                  <el-form-item label="自动创建档案">
                    <el-switch
                      v-model="otherSet.AutomaticFileCreation.value2"
                      active-color="#13ce66"
                      inactive-color="#ff4949"
                      @change="automaticChange"
                    />
                  </el-form-item>
                </el-tooltip>
              </el-col>

              <el-col :span="6">
                <el-form-item size="mini" label="翻单带入物料">
                  <el-switch
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    v-model="otherSet.deliveryMaterial.value"
                    :active-value="1"
                    :inactive-value="0"
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item size="mini" label="瓦楞方向是否固定">
                  <el-switch
                    active-color="#13ce66"
                    inactive-color="#ff4949"
                    v-model="otherSet.courrugatedDriect.value"
                    :active-value="1"
                    :inactive-value="0"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item size="mini" label="交期预警天数">
                  <el-input
                    v-model="otherSet.deliveryWarn.value"
                    placeholder="请输入预警天数"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    clearable
                  />
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item
                  prop="outsourcingTheReceipt.value"
                  size="mini"
                  label="外协数量比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.outsourcingTheReceipt.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>

              <el-col :span="6">
                <el-form-item
                  prop="outReceiveOver.value"
                  size="mini"
                  label="外协回单比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.outReceiveOver.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item
                  prop="qcQualified.value"
                  size="mini"
                  label="质检合格数量比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.qcQualified.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="preWorkMore.value"
                  size="mini"
                  label="印前报工比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.preWorkMore.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="cutWordMore.value"
                  size="mini"
                  label="切纸报工比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.cutWordMore.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item
                  prop="printWorkMore.value"
                  size="mini"
                  label="印刷报工比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.printWorkMore.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="afterWorkMore.value"
                  size="mini"
                  label="印后报工比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.afterWorkMore.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="formingWorkMore.value"
                  size="mini"
                  label="成型报工比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.formingWorkMore.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item
                  prop="procurementWarehousing.value"
                  size="mini"
                  label="采购入库超比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.procurementWarehousing.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="acquisitionOfWarehouse.value"
                  size="mini"
                  label="领料出库超比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.acquisitionOfWarehouse.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item
                  prop="finishedProductComplete.value"
                  size="mini"
                  label="成品完成超比例：允许超出"
                >
                  <el-input
                    v-model="otherSet.finishedProductComplete.value"
                    placeholder="请输入比例"
                    clearable
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col :span="6">
                <el-form-item
                  prop="orderConfig.value"
                  size="mini"
                  label="单据占用"
                  @change="orderConfigChange"
                >
                  <el-radio-group v-model="otherSet.orderConfig.state">
                    <el-radio :label="0">系统提醒</el-radio>
                    <el-radio :label="1">限制操作</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="7">
                <el-form-item size="mini" label="裱瓦裁剪尺寸">
                  <div class="flex">
                    <el-input
                      v-model="otherSet.courrugatedLength.value"
                      placeholder="瓦楞长"
                      clearable
                      style="width: 85px"
                    />
                    <el-input
                      v-model="otherSet.courrugatedWidth.value"
                      placeholder="瓦楞宽"
                      clearable
                      style="width: 85px; margin-left: 10px"
                    />
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <!-- <el-form-item
                  prop="materialConfig.value"
                  size="mini"
                  label="领料设置"
                  style="display: flex"
                >
                  <el-radio-group
                    v-model="otherSet.materialConfig.value"
                    @change="materialConfigChange"
                  >
                    <el-radio :label="1">工单提交→仓库领料</el-radio>
                    <el-radio :label="0">工单提交→领料申请单→仓库领料</el-radio>
                  </el-radio-group>
                </el-form-item> -->
              </el-col>
            </el-row>
          </el-card>
        </el-form>
        <div class="submit-btn">
          <el-button type="primary" size="mini" @click="updateProduct"
            >确定
          </el-button>
        </div>
      </el-tab-pane>
      <!-- erp设置 -->
      <el-tab-pane label="ERP设置" name="third">
        <el-form
          ref="erpForm"
          :model="erpSet"
          :inline="true"
          :rules="rules_erp"
          label-width="280px"
          class="otherset-Form"
        >
          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item label="部件序列号:  编码前缀">
                  <el-input
                    v-model="erpSet.部件序列号前缀.sysValue"
                    placeholder="请输入"
                    clearable
                  />
                </el-form-item>
              </el-col>

              <el-col>
                <el-form-item label="编码规则">
                  <el-select
                    v-model="erpSet.部件序列号规则.sysValue"
                    clearable
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in codeRules"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col>
                <el-form-item label="编码长度">
                  <el-input-number
                    v-model="erpSet.部件序列号长度.sysValue"
                    :min="1"
                    :max="10"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item label="编码格式" style="maring-top: 10px">
                  <label>{{ codeMantissa }} </label>
                </el-form-item>
              </el-col>
              <el-col> </el-col>
              <el-col> </el-col>
            </el-row>
          </el-card>
          <!-- <el-card>
            <el-form-item prop="taxRate.sysValue" size="mini" label="税率：">
              <el-input
                v-model="erpSet.taxRate.sysValue"
                placeholder="请输入税率"
                clearable
                type="number"
              >
                <span slot="suffix" class="backbill-persent">%</span>
              </el-input>
            </el-form-item>
          </el-card>-->
          <el-card>
            <!-- <el-form
              :inline="true"
              :model="beginForm"
              label-width="100px"
              size="small"
              style="margin-top: 20px"
            > -->
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item label="会计期间设置">
                  <el-radio-group
                    v-model="beginForm.periodType"
                    :disabled="beginForm.status"
                  >
                    <el-radio label="按自然月" />
                    <el-radio label="按日期结转" />
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="启用日期">
                  <el-date-picker
                    v-model="beginForm.beginDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy 年 MM 月 dd 日"
                    value-format="yyyy-MM-dd"
                    :readonly="beginForm.status"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item>
                  <el-button
                    v-if="!beginForm.status"
                    type="primary"
                    @click="confirmPeriod"
                    >确定</el-button
                  >
                </el-form-item>
              </el-col>
            </el-row>
            <!-- </el-form> -->
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="外协审批">
                  <el-radio-group v-model="erpSet.外协审批.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="批次管理">
                  <el-radio-group v-model="erpSet.批次管理.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item
                  prop=""
                  size="mini"
                  label="工艺尚未生产:允许提前质检"
                >
                  <el-radio-group
                    v-model="erpSet.工艺尚未生产_允许提前质检.sysValue"
                  >
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="采购审批">
                  <el-radio-group v-model="erpSet.采购审批.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>

              <el-col>
                <el-form-item prop size="mini" label="采购金额计算">
                  <el-radio-group v-model="erpSet.采购单价从金额计算.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item
                  prop
                  size="mini"
                  label="工单完成:允许未领料数据显示"
                >
                  <el-radio-group v-model="erpSet.工单完成.sysValue">
                    <el-radio :label="'1'">开启</el-radio>
                    <el-radio :label="'0'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>

              <!--    <el-form-item prop size="mini" label="物流回单比例：允许超出">
                  <el-input
                    v-model="erpSet.物流回单比例.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  >
                    <span slot="suffix" class="backbill-persent">%</span>
                  </el-input>
                </el-form-item>-->
            </el-row>

            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="卷号管理">
                  <el-radio-group v-model="erpSet.卷号管理.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="订单开票">
                  <el-radio-group v-model="erpSet.订单开票.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <!-- 订单其他费用 -->
                <el-form-item prop size="mini" label="订单其他费用">
                  <el-radio-group v-model="erpSet.订单其他费用.sysValue">
                    <el-radio :label="'true'">开启</el-radio>
                    <el-radio :label="'false'">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row type="flex">
              <el-col :span="24">
                <el-form-item prop size="mini" label="收款流程">
                  <el-radio-group v-model="erpSet.收款流程.sysValue">
                    <el-radio :label="'1'">订单-销售发票-收款单 </el-radio>
                    <el-radio :label="'2'">订单-对账单-销售发票-收款单</el-radio>
                    <el-radio :label="'3'">出库单-销售发票-收款单</el-radio>
                    <el-radio :label="'4'">出库单-对账单-销售发票-收款单</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col> 
            </el-row>

            <el-row type="flex">
              <el-col :span="24">
                <el-form-item prop size="mini" label="付款流程">
                  <el-radio-group v-model="erpSet.付款流程.sysValue">
                    <el-radio :label="'1'">采购入库/外协回单-采购发票/外协发票-付款单</el-radio>
                    <el-radio :label="'2'">采购入库/外协回单-对账单-采购发票/外协发票-付款单</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col> 
            </el-row>


            <!--   <el-row style="margin-top: 10px">
             <el-form-item prop size="mini" label="追溯码自动开关">
                <el-radio-group v-model="erpSet.追溯码自动开关.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item> 
              <el-form-item prop size="mini" label="是否启用追溯码">
                <el-radio-group v-model="erpSet.是否启用追溯码.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item prop size="mini" label="追溯码规则">
                <el-input
                  v-model="erpSet.追溯码规则.sysValue"
                  placeholder="请输入"
                  clearable
                  type="number"
                />
              </el-form-item>
            </el-row> -->

            <!--  <el-row style="margin-top: 10px">
            <el-form-item prop size="mini" label="核价配置开关">
                <el-radio-group v-model="erpSet.核价配置开关.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item> 
            </el-row>-->

            <!-- 工单原料尺寸自动生成 -->
            <!-- <el-row style="margin-top: 10px">
              <el-form-item prop size="mini" label="工单原料自动生成">
                <span>长+</span>
                <el-input
                  style="display: inline-block; width: 80px"
                  v-model="erpSet.原料尺寸生成规则长.sysValue"
                  clearable
                  @input="changeSizeLong"
                ></el-input>
                <span>宽+</span>
                <el-input
                  style="display: inline-block; width: 80px"
                  v-model="erpSet.原料尺寸生成规则宽.sysValue"
                  clearable
                  @input="changeSizeWidth"
                ></el-input>
                <el-radio-group
                  style="display: inline-block"
                  v-model="isOpenSize"
                  @change="changeIsOpenSize"
                >
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-row> -->
            <!-- 工单用料采购自动入库 -->
            <!-- 
                     <el-row>
     
              <el-form-item prop size="mini" label="工单用料采购自动入库">
                <el-radio-group v-model="erpSet.采购自动入库.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item> -->
            <!-- 工单用料生产自动出库 -->
            <!-- <el-form-item prop size="mini" label="工单用料生产自动出库">
                <el-radio-group v-model="erpSet.工单原料自动出库.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item> 
            </el-row>-->

            <!-- 比价过期 -->
            <!--  <el-row style="margin-top: 10px">
  
           <el-form-item prop size="mini" label="询价有效日期：">
                <el-input
                  v-model="erpSet.比价过期.sysValue"
                  placeholder="请输入"
                  clearable
                  type="number"
                />
              </el-form-item> 
            </el-row>-->
          </el-card>

          <el-card>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="数量小数位数：">
                  <el-input
                    v-model="erpSet.numberDecimal.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="单价小数位数：">
                  <el-input
                    v-model="erpSet.priceDecimal.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="金额小数位数：">
                  <el-input
                    v-model="erpSet.amountDecimal.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card v-if="false">
            <el-divider content-position="left">核算报价设置</el-divider>

            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="报价比例1">
                  <el-input
                    v-model="erpSet.报价比例1.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="报价比例2">
                  <el-input
                    v-model="erpSet.报价比例2.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="管理系数">
                  <el-input
                    v-model="erpSet.管理系数.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row
              type="flex"
              class="row-bg"
              justify="space-around"
              style="margin-top: 10px"
            >
              <el-col>
                <el-form-item prop size="mini" label="业务系数">
                  <el-input
                    v-model="erpSet.业务系数.sysValue"
                    placeholder="请输入"
                    clearable
                    type="number"
                  />
                </el-form-item>
              </el-col>
              <el-col> </el-col>
              <el-col> </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-row>
              <el-divider content-position="left">信用控制方式</el-divider>
              <el-form-item prop size="mini" label="信用额度">
                <el-radio-group v-model="erpSet.信用额度控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item prop size="mini" label="信用期限">
                <el-radio-group v-model="erpSet.信用期限控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item prop size="mini" label="信用立账依据">
                <el-radio-group v-model="erpSet.信用立账依据.sysValue">
                  <el-radio :label="'0'">出库单</el-radio>
                  <el-radio :label="'1'">对账单</el-radio>
                  <el-radio :label="'2'">发票单</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-row>
            <el-row>
              <el-divider content-position="left">信用控制单据</el-divider>
              <el-form-item prop size="mini" label="订单">
                <el-radio-group v-model="erpSet.订单信用控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item prop size="mini" label="工单">
                <el-radio-group v-model="erpSet.工单信用控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item prop size="mini" label="销售单">
                <el-radio-group v-model="erpSet.销售单信用控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-row>
            <!-- <el-row>
              <el-divider content-position="left">信用期限</el-divider>
              <el-form-item prop size="mini" label="信用期限">
                <el-radio-group v-model="erpSet.信用期限日期控制.sysValue">
                  <el-radio :label="'1'">订单日期</el-radio>
                  <el-radio :label="'2'">销售单日期</el-radio>
                  <el-radio :label="'3'">销售出库单日期</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-row> -->
            <el-row>
              <el-divider content-position="left">超信用审批</el-divider>
              <el-form-item prop size="mini" label="超信用审批">
                <el-radio-group v-model="erpSet.超信用审批控制.sysValue">
                  <el-radio :label="'true'">开启</el-radio>
                  <el-radio :label="'false'">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-row>
          </el-card>

          <el-card>
            <el-divider content-position="left">自动入库</el-divider>

            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="成品入库">
                  <el-radio-group v-model="erpSet.成品入库.sysValue">
                    <el-radio :label="'0'">手动入库</el-radio>
                    <el-radio :label="'1'">自动入库</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item prop size="mini" label="半成品入库">
                  <el-radio-group v-model="erpSet.半成品入库.sysValue">
                    <el-radio :label="'0'">手动入库</el-radio>
                    <el-radio :label="'1'">自动入库</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col><div class="grid-content bg-purple"></div> </el-col>
            </el-row>
          </el-card>

          <el-card>
            <el-divider content-position="left">销售出库</el-divider>
            <el-row type="flex" class="row-bg" justify="space-around">
              <el-col>
                <el-form-item prop size="mini" label="销售出库">
                  <el-radio-group v-model="erpSet.销售出库.sysValue">
                    <el-radio :label="'0'">手动出库</el-radio>
                    <el-radio :label="'1'">自动出库</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col> </el-col>
              <el-col> </el-col>
            </el-row>
          </el-card>

          <div class="submit-btn">
            <el-button type="primary" size="mini" @click="updateErpSetting"
              >确定</el-button
            >
          </div>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import * as settleAccountsApi from "@/api/warehouse/settleAccounts";

import psls from "./module/psls";
import {
  getProduct,
  updateProduct,
  updateErp,
  getErpSettingData,
} from "@/api/system/sys";
export default {
  name: "SystemSet",
  components: {
    psls,
  },
  data() {
    const validBackBill = (rule, value, callback) => {
      const reg = /(^0(\.\d{1,2})?$)|(^[1-9]\d*(\.\d{1,2})?$)/;
      if (value) {
        if (!reg.test(Number(value))) {
          callback(new Error("应输入整数和小数"));
        } else {
          const arr = rule.field.split(".");
          this.otherSet[arr[0]].value = Number(value);
          callback();
        }
      } else {
        if (Number(value) === 0) {
          const arr = rule.field.split(".");
          this.otherSet[arr[0]].value = Number(value);
          callback();
        } else {
          callback(new Error("应输入整数和小数"));
        }
      }
    };
    const validBackBill2 = (rule, value, callback) => {
      const reg = /(^0(\.\d{1,2})?$)|(^[1-9]\d*(\.\d{1,2})?$)/;
      if (value) {
        if (!reg.test(Number(value))) {
          callback(new Error("应输入整数和小数"));
        } else {
          const arr = rule.field.split(".");
          this.erpSet[arr[0]].sysValue = Number(value);
          callback();
        }
      } else {
        if (Number(value) === 0) {
          const arr = rule.field.split(".");
          this.erpSet[arr[0]].sysValue = Number(value);
          callback();
        } else {
          callback(new Error("应输入整数和小数"));
        }
      }
    };
    return {
      beginForm: {
        periodType: "按自然月", // 按日期结转  按自然月
        status: false, // 是否启用标志
        beginDate: null,
      },
      showTip: true,
      // 默认第一页并自动加载第一页数据
      activeName: "first",
      // 其他设置
      otherSet: {
        HnzWorkPlan: {
          value: "",
          key: "HNZ_WORK_PLAN",
        },
        deliveryWarn: {
          value: "",
          key: "DELIVERY_WARN",
        },
        deliveryMaterial: {
          value: "",
          key: "AUTO_COPY_MATERIAL",
        },
        courrugatedLength: {
          value: "",
          key: "CORRUGATED_LENGTH",
        },
        courrugatedWidth: {
          value: "",
          key: "CORRUGATED_WIDTH",
        },
        courrugatedDriect: {
          value: "",
          key: "CORRUGATED_FIXED_DIRECTION",
        },
        outReceiveOver: {
          value: "",
          key: "OUT_RECEIVE",
        },
        qcQualified: {
          value: "",
          key: "QC_QUALIFIED",
        },
        preWorkMore: {
          value: "",
          key: "PRE_WORK_MORE",
        },
        cutWordMore: {
          value: "",
          key: "CUT_WORK_MORE",
        },
        printWorkMore: {
          value: "",
          key: "PRINT_WORK_MORE",
        },
        afterWorkMore: {
          value: "",
          key: "AFTER_WORK_MORE",
        },
        formingWorkMore: {
          value: "",
          key: "FORMING_WORK_MORE",
        },
        workFinishSort: {
          value2: false,
          value: "",
          key: "WORK_FINISH_SORT",
        },
        reportWork: {
          value2: false,
          value: null,
          key: "REPORT_WORK",
        },
        oneKeyReportWork: {
          value2: false,
          value: null,
          key: "ONEKEY_WORK",
        },
        produceQcFlow: {
          value2: false,
          value: "",
          key: "PRODUCE_QC_FLOW",
        },
        archiveCusCode: {
          value2: false,
          value: "",
          key: "ARCHIVE_CUS_CODE",
        },
        AutomaticFileCreation: {
          value2: false,
          value: "",
          key: "ARCHIVE_CUS",
        },
        procurementWarehousing: {
          value: "",
          key: "PURCHASE_IN_STORAGE",
        },
        acquisitionOfWarehouse: {
          value: "",
          key: "MATERIAL_OUT_STORAGE",
        },
        // finishingWarehousing: {
        //   value: '',
        //   key: 'FINISH_IN_STORAGE'
        // },
        finishedProductComplete: {
          value: "",
          key: "FINISH_PRODUCT_COMPLETED",
        },
        outsourcingTheReceipt: {
          value: "",
          key: "OUT_NUMBER",
        },
        materialConfig: {
          value: "",
          key: "MATERIAL_CONFIG",
        },
        orderConfig: {
          state: "",
          key: "ORDER_OCCUPY",
        },
      },
      rules: {
        "outReceiveOver.value": [
          {
            required: true,
            message: "回单比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "qcQualified.value": [
          {
            required: true,
            message: "质检超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "preWorkMore.value": [
          {
            required: true,
            message: "印前超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "cutWordMore.value": [
          {
            required: true,
            message: "切纸超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "printWorkMore.value": [
          {
            required: true,
            message: "印刷超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "afterWorkMore.value": [
          {
            required: true,
            message: "印后超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "formingWorkMore.value": [
          {
            required: true,
            message: "成型超出比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "procurementWarehousing.value": [
          {
            required: true,
            message: "采购入库超比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "acquisitionOfWarehouse.value": [
          {
            required: true,
            message: "领料入库超比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        // 'finishingWarehousing.value': [
        //   {
        //     required: true,
        //     message: '外协回单超比例不能为空',
        //     trigger: 'blur'
        //   },
        //   {
        //     validator: validBackBill,
        //     trigger: 'blur'
        //   }
        // ],
        "finishedProductComplete.value": [
          {
            required: true,
            message: "成品完成超比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
        "outsourcingTheReceipt.value": [
          {
            required: true,
            message: "外协数量比例不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill,
            trigger: "blur",
          },
        ],
      },
      // erp设置
      erpSet: {
        taxRate: {
          sysValue: "1",
          sysKey: "TAX_RATE",
        },
        numberDecimal: {
          sysValue: "",
          sysKey: "NUMBER_DECIMAL",
        },
        priceDecimal: {
          sysValue: "",
          sysKey: "PRICE_DECIMAL",
        },
        amountDecimal: {
          sysValue: "",
          sysKey: "AMOUNT_DECIMAL",
        },

        报价比例1: {
          sysValue: "",
          sysKey: "报价比例1",
        },
        报价比例2: {
          sysValue: "",
          sysKey: "报价比例2",
        },
        业务系数: {
          sysValue: "",
          sysKey: "业务系数",
        },
        管理系数: {
          sysValue: "",
          sysKey: "管理系数",
        },
        信用额度控制: {
          sysValue: "",
          sysKey: "信用额度控制",
        },
        信用期限控制: {
          sysValue: "",
          sysKey: "信用期限控制",
        },
        信用立账依据: {
          sysValue: "",
          sysKey: "信用立账依据",
        },
        订单信用控制: {
          sysValue: "",
          sysKey: "订单信用控制",
        },
        工单信用控制: {
          sysValue: "",
          sysKey: "工单信用控制",
        },
        销售单信用控制: {
          sysValue: "",
          sysKey: "销售单信用控制",
        },
        // 信用期限日期控制: {
        //   sysValue: "",
        //   sysKey: "信用期限日期控制",
        // },
        超信用审批控制: {
          sysValue: "",
          sysKey: "超信用审批控制",
        },
        收款流程: {
          sysValue: "",
          sysKey: "收款流程",
        },
        付款流程: {
          sysValue: "",
          sysKey: "付款流程",
        },
        部件序列号前缀: {
          sysValue: "",
          sysKey: "部件序列号前缀",
        },
        部件序列号规则: {
          sysValue: "",
          sysKey: "部件序列号规则",
        },
        部件序列号长度: {
          sysValue: "",
          sysKey: "部件序列号长度",
        },
        // 订单发票流程: {
        //   sysValue: '',
        //   sysKey: '订单发票流程'
        // },
        采购审批: {
          sysValue: "",
          sysKey: "采购审批",
        },
        外协审批: {
          sysValue: "",
          sysKey: "外协审批",
        },
        批次管理: {
          sysValue: "",
          sysKey: "批次管理",
        },
        物流回单比例: {
          sysValue: "",
          sysKey: "物流回单比例",
        },
        追溯码自动开关: {
          sysValue: "",
          sysKey: "追溯码自动开关",
        },
        是否启用追溯码: {
          sysValue: "",
          sysKey: "是否启用追溯码",
        },
        采购单价从金额计算: {
          sysValue: "",
          sysKey: "采购单价从金额计算",
        },
        工单完成: {
          sysValue: "",
          sysKey: "工单完成",
        },
        追溯码规则: {
          sysValue: "",
          sysKey: "追溯码规则",
        },
        核价配置开关: {
          sysValue: "",
          sysKey: "核价配置开关",
        },
        原料尺寸生成规则长: {
          sysKey: "原料尺寸生成规则长",
          sysValue: "",
        },
        原料尺寸生成规则宽: {
          sysKey: "原料尺寸生成规则宽",
          sysValue: "",
        },
        订单其他费用: {
          sysKey: "订单其他费用",
          sysValue: "false",
        },
        卷号管理: {
          sysValue: "",
          sysKey: "卷号管理",
        },
        订单开票: {
          sysValue: "",
          sysKey: "订单开票",
        },
        采购自动入库: {
          sysValue: "false",
          sysKey: "采购自动入库",
        },
        工单原料自动出库: {
          sysValue: "false",
          sysKey: "工单原料自动出库",
        },
        比价过期: {
          sysValue: "",
          sysKey: "比价过期",
        },
        工艺尚未生产_允许提前质检: {
          sysValue: "",
          sysKey: "工艺尚未生产_允许提前质检",
        },
        成品入库: {
          sysValue: "",
          sysKey: "成品入库",
        },
        半成品入库: {
          sysValue: "",
          sysKey: "半成品入库",
        },
        销售出库: {
          sysValue: "",
          sysKey: "销售出库",
        },
      },
      rules_erp: {
        "taxRate.sysValue": [
          {
            required: true,
            message: "税率不能为空",
            trigger: "blur",
          },
          {
            validator: validBackBill2,
            trigger: "blur",
          },
        ],
      },
      // 部件序列号编码规则选项
      codeRules: [
        {
          id: 1,
          label: "年",
          value: "yy",
        },
        {
          id: 2,
          label: "年月",
          value: "yyMM",
        },
        {
          id: 3,
          label: "年月日",
          value: "yyMMdd",
        },
      ],
      // 是否开启原料尺寸生成规则
      isOpenSize: "false",
    };
  },
  computed: {
    codeMantissa() {
      const codeMantissa = "0000000000";
      return (
        this.erpSet.部件序列号前缀.sysValue +
        this.erpSet.部件序列号规则.sysValue +
        codeMantissa.slice(0, this.erpSet.部件序列号长度.sysValue)
      );
    },
  },
  created() {
    this.getYears();
    this.$nextTick(() => {
      this.$refs.psls.queryAllPlane();
    });
    this.getErpSettingData();
    this.getProduct();
  },
  mounted() {
    this.showTip = JSON.parse(localStorage.getItem("showTip"));
    this.$store.dispatch("settings/changeSetting", {
      key: "showTip",
      value: this.showTip,
    });
    this.getProduct();
  },
  methods: {
    // 改变 原料尺寸生成规则长 的值
    changeSizeLong(val) {
      if (
        (this.erpSet.原料尺寸生成规则长.sysValue !== "" &&
          this.erpSet.原料尺寸生成规则长.sysValue !== null) ||
        (this.erpSet.原料尺寸生成规则宽.sysValue !== "" &&
          this.erpSet.原料尺寸生成规则宽.sysValue !== null)
      ) {
        this.isOpenSize = "true";
      } else {
        this.isOpenSize = "false";
      }
    },
    // 改变 原料尺寸生成规则宽 的值
    changeSizeWidth(val) {
      if (
        (this.erpSet.原料尺寸生成规则长.sysValue !== "" &&
          this.erpSet.原料尺寸生成规则长.sysValue !== null) ||
        (this.erpSet.原料尺寸生成规则宽.sysValue !== "" &&
          this.erpSet.原料尺寸生成规则宽.sysValue !== null)
      ) {
        this.isOpenSize = "true";
      } else {
        this.isOpenSize = "false";
      }
    },
    // 改变 原料尺寸生成规则是否启用 的值
    changeIsOpenSize(val) {
      if (val == "false") {
        this.erpSet.原料尺寸生成规则长.sysValue = "";
        this.erpSet.原料尺寸生成规则宽.sysValue = "";
      } else {
        this.erpSet.原料尺寸生成规则长.sysValue = 0;
        this.erpSet.原料尺寸生成规则宽.sysValue = 0;
      }
    },
    getYears() {
      settleAccountsApi
        .findYear()
        .then((res) => {
          if (res.success) {
            if (res.data.content.length === 0) {
              this.beginForm.status = false;
            } else {
              this.beginForm.status = true;
              if (res.data.content.date === null) {
                this.beginForm.status = false;
              } else {
                this.beginForm.status = true;
                this.beginForm.beginDate = res.data.content.date;
                if (res.data.content.type === "非自然月") {
                  this.beginForm.periodType = "按日期结转";
                } else {
                  this.beginForm.periodType == "按自然月";
                }
              }
            }
          }
        })
        .catch(() => {});
    },
    confirmPeriod() {
      if (this.beginForm.beginDate === null) {
        this.$message.error("请先输入启用日期");
        return false;
      }
      this.$confirm(
        "是否设置会计启用日期, 此操作不能取消, 是否确认继续",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          this.savePeriod();
        })
        .catch(() => {});
    },
    valChange(val) {
      localStorage.setItem("showTip", val);
      this.$store.dispatch("settings/changeSetting", {
        key: "showTip",
        value: val,
      });
    },
    reportWorkChange(val) {
      this.otherSet.reportWork.state = val ? 1 : 0;
    },
    oneKeyReportWorkChange(val) {
      this.otherSet.oneKeyReportWork.state = val ? 1 : 0;
    },
    workFinishSortChange(val) {
      this.otherSet.workFinishSort.state = val ? 1 : 0;
    },
    produceQcFlowChange(val) {
      this.otherSet.produceQcFlow.state = val ? 1 : 0;
    },
    archiveCusCodeChange(val) {
      this.otherSet.archiveCusCode.state = val ? 1 : 0;
    },
    automaticChange(val) {
      this.otherSet.AutomaticFileCreation.state = val ? 1 : 0;
    },
    materialConfigChange(val) {
      this.otherSet.materialConfig.state = val ? 1 : 0;
    },
    orderConfigChange(val) {
      this.otherSet.orderConfig.state = val ? 0 : 1;
    },
    handleClick(tab, event) {},
    // 获取设置其他设置
    async getProduct() {
      const res = await getProduct();
      if (res.success) {
        const { content } = res.data;
        console.log(content, "////");
        content.forEach((item) => {
          if (item.key === "CORRUGATED_LENGTH") {
            Object.assign(this.otherSet.courrugatedLength, item);
          }
          if (item.key === "CORRUGATED_WIDTH") {
            Object.assign(this.otherSet.courrugatedWidth, item);
          }
          if (item.key === "CORRUGATED_FIXED_DIRECTION") {
            Object.assign(this.otherSet.courrugatedDriect, item);
          }
          if (item.key === "AUTO_COPY_MATERIAL") {
            Object.assign(this.otherSet.deliveryMaterial, item);
          }
          if (item.key === "HNZ_WORK_PLAN") {
            Object.assign(this.otherSet.HnzWorkPlan, item);
          }

          if (item.key === "OUT_RECEIVE") {
            Object.assign(this.otherSet.outReceiveOver, item);
          }
          if (item.key === "DELIVERY_WARN") {
            Object.assign(this.otherSet.deliveryWarn, item);
          }
          if (item.key === "QC_QUALIFIED") {
            Object.assign(this.otherSet.qcQualified, item);
          }
          if (item.key === "PRE_WORK_MORE") {
            Object.assign(this.otherSet.preWorkMore, item);
          }
          if (item.key === "CUT_WORK_MORE") {
            Object.assign(this.otherSet.cutWordMore, item);
          }
          if (item.key === "PRINT_WORK_MORE") {
            Object.assign(this.otherSet.printWorkMore, item);
          }
          if (item.key === "AFTER_WORK_MORE") {
            Object.assign(this.otherSet.afterWorkMore, item);
          }
          if (item.key === "FORMING_WORK_MORE") {
            Object.assign(this.otherSet.formingWorkMore, item);
          }
          if (item.key === "PURCHASE_IN_STORAGE") {
            Object.assign(this.otherSet.procurementWarehousing, item);
          }
          if (item.key === "MATERIAL_OUT_STORAGE") {
            Object.assign(this.otherSet.acquisitionOfWarehouse, item);
          }
          // if (item.key === 'FINISH_IN_STORAGE') {
          //   Object.assign(this.otherSet.finishingWarehousing, item)
          // }
          if (item.key === "FINISH_PRODUCT_COMPLETED") {
            Object.assign(this.otherSet.finishedProductComplete, item);
          }
          if (item.key === "WORK_FINISH_SORT") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.workFinishSort, item);
          }
          if (item.key === "REPORT_WORK") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.reportWork, item);
          }
          if (item.key === "ONEKEY_WORK") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.oneKeyReportWork, item);
          }
          if (item.key === "PRODUCE_QC_FLOW") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.produceQcFlow, item);
          }
          if (item.key === "ARCHIVE_CUS_CODE") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.archiveCusCode, item);
          }
          if (item.key === "ARCHIVE_CUS") {
            this.$set(item, "value2", !!item.state);
            Object.assign(this.otherSet.AutomaticFileCreation, item);
          }
          if (item.key === "OUT_NUMBER") {
            Object.assign(this.otherSet.outsourcingTheReceipt, item);
          }
          if (item.key === "MATERIAL_CONFIG") {
            Object.assign(this.otherSet.materialConfig, item);
          }
          if (item.key === "ORDER_OCCUPY") {
            Object.assign(this.otherSet.orderConfig, item);
          }
        });
        // console.log('/erpSet', this.erpSet)
      }
    },
    // 更新设置
    updateProduct() {
      this.$refs.otherSetForm.validate(async (valid) => {
        if (valid) {
          const arr = [];
          Object.keys(this.otherSet).forEach((item) => {
            arr.push(this.otherSet[item]);
          });
          const res = await updateProduct(arr);
          if (res.success) {
            this.$message({
              type: "success",
              message: "设置成功",
            });
          }
        }
      });
    },
    // 更新ERP设置
    updateErpSetting() {
      this.$refs.erpForm.validate(async (valid) => {
        if (valid) {
          const arr = [];
          Object.keys(this.erpSet).forEach((item) => {
            arr.push(this.erpSet[item]);
          });
          const res = await updateErp(arr);
          if (res.success) {
            arr.forEach((item) => {
              if (item.sysKey === "TAX_RATE") {
                localStorage.setItem(
                  "taxRate",
                  item.sysValue ? item.sysValue : 0
                );
              }
              if (item.sysKey === "NUMBER_DECIMAL") {
                localStorage.setItem(
                  "numberDecimal",
                  item.sysValue ? item.sysValue : 2
                );
              }
              if (item.sysKey === "PRICE_DECIMAL") {
                localStorage.setItem(
                  "priceDecimal",
                  item.sysValue ? item.sysValue : 2
                );
              }
              if (item.sysKey === "AMOUNT_DECIMAL") {
                localStorage.setItem(
                  "amountDecimal",
                  item.sysValue ? item.sysValue : 2
                );
              }
              if (item.sysKey === "原料尺寸生成规则长") {
                localStorage.setItem("原料尺寸生成规则长", item.sysValue);
              }
              if (item.sysKey === "原料尺寸生成规则宽") {
                localStorage.setItem("原料尺寸生成规则宽", item.sysValue);
              }
              if (item.sysKey === "订单其他费用") {
                localStorage.setItem("订单其他费用", item.sysValue);
              }
              if (item.sysKey === "采购自动入库") {
                localStorage.setItem("采购自动入库", item.sysValue);
              }
            });
            this.$message({
              type: "success",
              message: "设置成功",
            });
          }
        }
      });
    },
    // 获取ERP设置数据
    getErpSettingData() {
      getErpSettingData().then((res) => {
        if (res.success) {
          this.showLog(res.data.content);
        }
      });
    },
    // 数据反显
    showLog(arr) {
      arr.forEach((item) => {
        if (item.sysKey === "TAX_RATE") {
          this.erpSet["taxRate"].sysValue = item.sysValue;
        }
        if (item.sysKey === "NUMBER_DECIMAL") {
          this.erpSet["numberDecimal"].sysValue = item.sysValue;
        }
        if (item.sysKey === "PRICE_DECIMAL") {
          this.erpSet["priceDecimal"].sysValue = item.sysValue;
        }
        if (item.sysKey === "AMOUNT_DECIMAL") {
          this.erpSet["amountDecimal"].sysValue = item.sysValue;
        }
        // 报价参数
        if (item.sysKey === "报价比例1") {
          this.erpSet["报价比例1"].sysValue = item.sysValue;
        }
        if (item.sysKey === "报价比例2") {
          this.erpSet["报价比例2"].sysValue = item.sysValue;
        }
        if (item.sysKey === "管理系数") {
          this.erpSet["管理系数"].sysValue = item.sysValue;
        }
        if (item.sysKey === "业务系数") {
          this.erpSet["业务系数"].sysValue = item.sysValue;
        }
        // 信用控制
        if (item.sysKey === "信用额度控制") {
          this.erpSet["信用额度控制"].sysValue = item.sysValue;
        }
        if (item.sysKey === "信用期限控制") {
          this.erpSet["信用期限控制"].sysValue = item.sysValue;
        }
        if (item.sysKey === "信用立账依据") {
          this.erpSet["信用立账依据"].sysValue = item.sysValue;
        }
        if (item.sysKey === "订单信用控制") {
          this.erpSet["订单信用控制"].sysValue = item.sysValue;
        }
        if (item.sysKey === "工单信用控制") {
          this.erpSet["工单信用控制"].sysValue = item.sysValue;
        }
        if (item.sysKey === "销售单信用控制") {
          this.erpSet["销售单信用控制"].sysValue = item.sysValue;
        }
        // if (item.sysKey === "信用期限日期控制") {
        //   this.erpSet["信用期限日期控制"].sysValue = item.sysValue;
        // }
        if (item.sysKey === "超信用审批控制") {
          this.erpSet["超信用审批控制"].sysValue = item.sysValue;
        }
        if (item.sysKey === "收款流程") {
          this.erpSet["收款流程"].sysValue = item.sysValue;
        }
        if (item.sysKey === "付款流程") {
          this.erpSet["付款流程"].sysValue = item.sysValue;
        }
        // if (item.sysKey === '订单发票流程') {
        //   this.erpSet['订单发票流程'].sysValue = item.sysValue
        // }
        if (item.sysKey === "采购审批") {
          this.erpSet["采购审批"].sysValue = item.sysValue;
        }
        if (item.sysKey === "部件序列号前缀") {
          this.erpSet["部件序列号前缀"].sysValue = item.sysValue;
        }
        if (item.sysKey === "部件序列号规则") {
          this.erpSet["部件序列号规则"].sysValue = item.sysValue;
        }
        if (item.sysKey === "部件序列号长度") {
          this.erpSet["部件序列号长度"].sysValue = item.sysValue;
        }
        if (item.sysKey === "外协审批") {
          this.erpSet["外协审批"].sysValue = item.sysValue;
        }
        if (item.sysKey === "批次管理") {
          this.erpSet["批次管理"].sysValue = item.sysValue;
        }
        if (item.sysKey === "物流回单比例") {
          this.erpSet["物流回单比例"].sysValue = item.sysValue;
        }
        if (item.sysKey === "追溯码自动开关") {
          this.erpSet["追溯码自动开关"].sysValue = item.sysValue;
        }
        if (item.sysKey === "是否启用追溯码") {
          this.erpSet["是否启用追溯码"].sysValue = item.sysValue;
        }
        if (item.sysKey === "采购单价从金额计算") {
          this.erpSet["采购单价从金额计算"].sysValue = item.sysValue;
        }
        if (item.sysKey === "工单完成") {
          this.erpSet["工单完成"].sysValue = item.sysValue;
        }
        if (item.sysKey === "追溯码规则") {
          this.erpSet["追溯码规则"].sysValue = item.sysValue;
        }
        if (item.sysKey === "核价配置开关") {
          this.erpSet["核价配置开关"].sysValue = item.sysValue;
        }
        if (item.sysKey === "原料尺寸生成规则长") {
          this.erpSet["原料尺寸生成规则长"].sysValue = item.sysValue;
          if (
            item.sysValue &&
            (item.sysValue !== "" || item.sysValue !== null)
          ) {
            this.isOpenSize = "true";
          }
        }
        if (item.sysKey === "原料尺寸生成规则宽") {
          this.erpSet["原料尺寸生成规则宽"].sysValue = item.sysValue;
          if (
            item.sysValue &&
            (item.sysValue !== "" || item.sysValue !== null)
          ) {
            this.isOpenSize = "true";
          }
        }
        if (item.sysKey === "订单其他费用") {
          this.erpSet["订单其他费用"].sysValue = item.sysValue;
        }
        if (item.sysKey === "卷号管理") {
          this.erpSet["卷号管理"].sysValue = item.sysValue;
        }
        if (item.sysKey === "订单开票") {
          this.erpSet["订单开票"].sysValue = item.sysValue;
        }
        if (item.sysKey === "采购自动入库") {
          this.erpSet["采购自动入库"].sysValue = item.sysValue;
        }
        if (item.sysKey === "工单原料自动出库") {
          this.erpSet["工单原料自动出库"].sysValue = item.sysValue;
        }
        if (item.sysKey === "比价过期") {
          this.erpSet["比价过期"].sysValue = item.sysValue;
        }
        if (item.sysKey === "成品入库") {
          this.erpSet["成品入库"].sysValue = item.sysValue;
        }
        if (item.sysKey === "半成品入库") {
          this.erpSet["半成品入库"].sysValue = item.sysValue;
        }
        if (item.sysKey === "销售出库") {
          this.erpSet["销售出库"].sysValue = item.sysValue;
        }
        if (item.sysKey === "工艺尚未生产_允许提前质检") {
          this.erpSet["工艺尚未生产_允许提前质检"].sysValue = item.sysValue;
        }
      });
      console.log(this.erpSet);
    },
    savePeriod() {
      let type = "自然月";
      if (this.beginForm.periodType === "按自然月") {
        type = "自然月";
      } else {
        type = "非自然月";
      }
      const params = { date: this.beginForm.beginDate, typeEnum: type };
      settleAccountsApi
        .savePeriod(params)
        .then((res) => {
          if (res.success) {
            this.beginForm.status = true;
            this.getYears();
          } else {
            this.$message.error("启用日期保存失败");
          }
        })
        .catch(() => {});
    },
  },
};
</script>

<style lang="scss" scoped>
.submit-btn {
  margin-top: 10px;
}

.el-card {
  margin-bottom: 20px;
  margin-left: 20px;

  ::v-deep .el-card__body {
    .el-form-item {
      margin-bottom: 0;
    }
  }
  ::v-deep .el-input-number--small {
    width: 200px;
  }
}
</style>
