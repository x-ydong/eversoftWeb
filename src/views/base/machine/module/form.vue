<template>
  <div>
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      :title="crud.status.title"
      width="1000px"
    >
      <el-form
        ref="form"
        :model="form"
        :rules="rules"
        class="form_style"
        size="mini"
        label-width="100px"
      >
        <el-form-item
          label="设备类型"
          prop="groupType"
          style="display: inline-block"
        >
          <el-select
            v-model="form.groupType"
            placeholder="请选择"
            style="width: 215px"
            @change="valChange"
          >
            <el-option
              v-for="item in deviceType"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="设备编号"
          prop="code"
          style="display: inline-block"
        >
          <el-input v-model="form.code" style="width: 215px" placeholder="不填系统自动生成" />
        </el-form-item>
        <br>
        <el-form-item
          label="主设备"
          prop="mainMachId"
          style="display: inline-block"
        >
          <el-select
            v-model="form.mainMachId"
            placeholder="请选择"
            style="width: 215px"
            clearable
            filterable
          >
            <el-option
              v-for="item in mainMachType"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="开数"
          prop="printOpen"
          style="display: inline-block"
        >
          <el-select
            v-model="form.printOpen"
            placeholder="请选择"
            style="width: 215px"
            clearable
            :disabled="openFlag"
          >
            <el-option
              v-for="item in openNum"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <br>
        <el-form-item
          label="设备型号"
          prop="model"
          style="display: inline-block"
        >
          <el-input v-model="form.model" style="width: 215px" />
        </el-form-item>
        <el-form-item
          label="设备名称"
          prop="name"
          style="display: inline-block"
        >
          <el-input v-model="form.name" style="width: 215px" />
        </el-form-item>
        <br>
        <el-form-item label="印色数" prop="color" style="display: inline-block;">
          <el-input-number
            v-model="form.color"
            controls-position="right"
            style="width: 215px"
            :min="0"
            :max="10"
          />
        </el-form-item>
        <el-form-item
          label="顺序报工"
          prop="finishLimit"
          style="display: inline-block; width: 200px;"
        >
          <el-switch v-model="form.finishLimit" />
        </el-form-item>
        <br>
        <el-form-item
          label="所属车间"
          prop="deptId"
          style="width: 314px"
        >
          <treeselect
            v-model="form.deptId"
            :options="depts"
            style="width: 215px"
            placeholder="选择部门"
          />
        </el-form-item>
        
        <el-form-item
          class="operatorIds"
          label="操作人"
          prop="userList"
          style="display: inline-block"
        >
          <el-select
            v-model="form.userList"
            value-key="id"
            placeholder="请选择"
            clearable
            multiple
            :disabled="!form.groupType"
            style="width: 215px"
            @visible-change="getOperator(form.groupType)"
          >
            <el-option
              v-for="item in operator"
              :key="item.username"
              :label="item.username"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-show="form.groupType === 'CUTTING'"
          label="印面"
          prop="printSurface"
          style="display: inline-block"
        >
          <el-select
            v-model="form.printSurface"
            placeholder="请选择"
            style="width: 215px"
          >
            <el-option
              v-for="item in surface"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <!-- 以下为印刷机特有属性 -->
        <el-form-item
          v-show="printFlag"
          label="板材咬口"
          prop="plateBite"
          style="display: inline-block"
        >
          <el-input-number
            v-model="form.plateBite"
            controls-position="right"
            :min="0"
            :max="10"
          />
        </el-form-item>
        <el-form-item
          v-show="printFlag"
          label="纸张咬口"
          prop="paperBite"
          style="display: inline-block; margin-left: 85px"
        >
          <el-input-number
            v-model="form.paperBite"
            controls-position="right"
            :min="0"
            :max="10"
          />
        </el-form-item>
        <el-form-item
          v-show="printFlag"
          label="陷印距离"
          prop="trappingDistance"
          style="display: inline-block; width: 315px"
        >
          <el-input-number
            v-model="form.trappingDistance"
            style="width: 215px"
            type="number"
          />
        </el-form-item>
        <!-- v-show="printFlag" -->
        <el-form-item
          label="设备模式"
          prop="printType"
          style="display: inline-block"
        >
          <el-select
            v-model="form.printType"
            placeholder="请选择"
            style="width: 215px"
          >
            <el-option
              v-for="item in ownPrintType"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-show="printFlag"
          label="板材尺寸"
          label-width="100px"
          style="display: inline-block; margin-right: 0"
        >
          <el-input
            v-model="form.plateLength"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="长度"
          >
            <div slot="suffix">
              <el-tooltip
                class="item"
                effect="dark"
                content="单位:毫米"
                placement="top-start"
              >
                <span tabIndex="200">mm</span>
              </el-tooltip>
            </div>
          </el-input>
          <span>×</span>
          <el-input
            v-model="form.plateWidth"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="宽度"
          >
            <div slot="suffix">
              <el-tooltip
                class="item"
                effect="dark"
                content="单位:毫米"
                placement="top-start"
              >
                <span tabIndex="201">mm</span>
              </el-tooltip>
            </div>
          </el-input>
        </el-form-item>
        <!-- v-show="printFlag" -->
        <el-form-item
          label="最大尺寸"
          label-width="100px"
          style="display: inline-block"
        >
          <el-input
            v-model="form.maxPrintLength"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="最大长度"
          >
            <el-tooltip
              slot="suffix"
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span tabIndex="202">mm</span>
            </el-tooltip>
          </el-input>
          <span v-if="sizeJudge">×</span>
          <el-input
            v-if="sizeJudge"
            v-model="form.maxPrintWidth"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="最大宽度"
          >
            <el-tooltip
              slot="suffix"
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span tabIndex="203">mm</span>
            </el-tooltip>
          </el-input>
        </el-form-item>
        <!-- v-show="printFlag" -->
        <el-form-item
          label="最小尺寸"
          label-width="100px"
          style="display: inline-block"
        >
          <el-input
            v-model="form.minPrintLength"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="最小长度"
          >
            <el-tooltip
              slot="suffix"
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span tabIndex="204">mm</span>
            </el-tooltip>
          </el-input>
          <span v-if="sizeJudge">×</span>
          <el-input
            v-if="sizeJudge"
            v-model="form.minPrintWidth"
            oninput="value=value.replace(/[^\d]/g,'')"
            style="width: 100px"
            placeholder="最小宽度"
          >
            <el-tooltip
              slot="suffix"
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span tabIndex="205">mm</span>
            </el-tooltip>
          </el-input>
        </el-form-item>
        <el-form-item
          label="厂家名称"
          label-width="100px"
          style="display: inline-block"
        >
          <el-input
            v-model="form.manufacturer"
            style="width: 215px"
            placeholder="厂家名称"
          />
        </el-form-item>
        <el-form-item
          label="出厂日期"
          label-width="100px"
          style="display: inline-block"
        >
          <el-date-picker
            v-model="form.productionDate"
            style="width: 200px"
            type="datetime"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd HH:mm:ss"
          />
        </el-form-item>

        <el-form-item
          label="瓦城"
          v-show="form.groupType === 'CORRUGATED'"
          prop="corrLayerNum"
          style="display: inline-block"
        >
          <el-input-number
            v-model="form.corrLayerNum"
            controls-position="right"
            :min="0"
            :max="10"
          />
        </el-form-item>

        <el-form-item
          v-show="form.groupType === 'PRINT'"
          label="印刷类型"
          prop="printType"
          style="display: inline-block"
        >
          <el-select
            v-model="form.printSurface"
            placeholder="请选择"
            style="width: 215px"
          >
            <el-option
              v-for="item in surface"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          v-show="showRoll"
          label-width="100px"
          label="甩长"
          class="inlineBlock"
        >
          <el-input v-model="form.rollLength">
            <div slot="suffix">
              <el-tooltip
                class="item"
                effect="dark"
                content="单位:毫米"
                placement="top-start"
              >
                <span tabIndex="206">mm</span>
              </el-tooltip>
            </div>
          </el-input>
          <!--  <el-input-number
            v-model="form.rollLength"
            controls-position="right"
            :min="0"
            :max="10"
          /> -->
        </el-form-item>
        <div ref="processTable" class="process_table">
          <el-tabs v-model="activeName">
            <el-tab-pane label="设备工艺" name="first">
              <div style="display: flex; justify-content: end">
                <el-button
                  type="primary"
                  icon="el-icon-edit"
                  size="mini"
                  @click="openProcessDialog"
                />
              </div>
              <!-- <div class="table_header">
                <span>设备工艺</span>
                <el-button type="primary" icon="el-icon-edit" size="mini" @click="openProcessDialog" />
              </div> -->
              <div class="table_con">
                <el-table
                  :header-cell-style="{
                    'background-color': '#F9F9F9',
                    'border-bottom': '1px RGBA(199, 199, 199, 1) solid',
                  }"
                  height="196px"
                  :data="form.machProcessList"
                  style="width: 100%"
                >
                  <el-table-column
                    prop="processName"
                    label="工艺名称"
                    width="180"
                    align="center"
                  />
                  <el-table-column
                    prop="effFx"
                    label="生产速率"
                    width="180"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.effFx === ''"
                        type="text"
                        @click="openInputDialog(scope.row, scope.column)"
                        ><i class="el-icon-edit"
                      /></el-button>
                      <span
                        v-else
                        @click="openInputDialog(scope.row, scope.column)"
                        >{{ scope.row.effFx }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="afterTimeFx"
                    label="后置时间"
                    width="180"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.afterTimeFx === ''"
                        type="text"
                        @click="openInputDialog(scope.row, scope.column)"
                        ><i class="el-icon-edit"
                      /></el-button>
                      <span
                        v-else
                        @click="openInputDialog(scope.row, scope.column)"
                        >{{ scope.row.afterTimeFx }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="setupTimeFx"
                    label="准备速率"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.setupTimeFx === ''"
                        type="text"
                        @click="openInputDialog(scope.row, scope.column)"
                        ><i class="el-icon-edit"
                      /></el-button>
                      <span
                        v-else
                        @click="openInputDialog(scope.row, scope.column)"
                        >{{ scope.row.setupTimeFx }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="wagesFx"
                    label="计件工资"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.wagesFx === ''"
                        type="text"
                        @click="openInputDialog(scope.row, scope.column)"
                        ><i class="el-icon-edit"
                      /></el-button>
                      <span
                        v-else
                        @click="openInputDialog(scope.row, scope.column)"
                        >{{ scope.row.wagesFx }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="remainFx"
                    label="余放"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.remainFx === ''"
                        type="text"
                        @click="openInputDialog(scope.row, scope.column)"
                        ><i class="el-icon-edit"
                      /></el-button>
                      <span
                        v-else
                        @click="openInputDialog(scope.row, scope.column)"
                        >{{ scope.row.remainFx }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column width="50">
                    <template slot-scope="scope">
                      <el-button type="text" @click="delProcess(scope.row)"
                        ><i class="el-icon-close"
                      /></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="配件/易损件" name="second">
              <div style="display: flex; justify-content: end">
                <el-button
                  type="primary"
                  icon="el-icon-plus"
                  size="mini"
                  @click="addParts"
                />
              </div>
              <div class="table_con">
                <el-table
                  :header-cell-style="{
                    'background-color': '#F9F9F9',
                    'border-bottom': '1px RGBA(199, 199, 199, 1) solid',
                  }"
                  height="196px"
                  style="width: 100%"
                  :data="form.machineAccessoriesDtoList"
                >
                  <el-table-column
                    prop="materialName"
                    label="配件名称"
                    width="180"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="useTime"
                    label="使用时间"
                    width="180"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="useTimes"
                    label="使用次数"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="period"
                    label="更换周期"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-select
                        v-model="scope.row.period"
                        placeholder="请选择"
                      >
                        <el-option
                          v-for="item in periods"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        >
                        </el-option>
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="value"
                    label="更换阈值"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                    <template slot-scope="scope">
                      <el-input v-model="scope.row.value" />
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="lastTime"
                    label="上传更换时间"
                    align="center"
                    :show-overflow-tooltip="true"
                  >
                  </el-table-column>
                  <el-table-column width="50">
                    <template slot-scope="scope">
                      <el-button
                        type="text"
                        @click="delParts(scope.row, scope.$index)"
                        ><i class="el-icon-close"
                      /></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        <!--  -->
        <el-form-item
          label="购入日期"
          prop="purchaseDate"
          style="display: inline-block"
          label-width="150px"
        >
          <el-date-picker
            v-model="form.purchaseDate"
            style="width: 200px"
            type="date"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd"
            :picker-options="pickerOptions1"
          />
        </el-form-item>
        <el-form-item
          label="保养周期"
          prop="upkeepPeriod"
          style="display: inline-block"
          label-width="150px"
        >
          <el-input
            v-model="form.upkeepPeriod"
            placeholder="保养周期"
            style="width: 200px"
          >
            <span slot="suffix">天</span>
          </el-input>
          <el-tooltip
            class="end-time-auto"
            effect="light"
            content="自动计算下次保养结束时间"
            placement="top-start"
          >
            <span @click="autoEndTime"><i class="el-icon-edit" /></span>
          </el-tooltip>
        </el-form-item>
        <el-form-item
          label="下次保养开始时间"
          prop="nextUpkeepBegin"
          style="display: inline-block"
          label-width="150px"
        >
          <el-date-picker
            v-model="form.nextUpkeepBegin"
            style="width: 200px"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择日期时间"
            :picker-options="pickerOptions2"
            @focus="beginTimeFocus"
          />
        </el-form-item>
        <el-form-item
          label="下次保养结束时间"
          prop="nextUpkeepEnd"
          style="display: inline-block"
          label-width="150px"
        >
          <el-date-picker
            v-model="form.nextUpkeepEnd"
            style="width: 200px"
            type="datetime"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            :picker-options="pickerOptions3"
            @focus="endTimeFocus"
          />
        </el-form-item>
        <br />
        <el-form-item
          label="工位机ID"
          label-width="150px"
          style="display: inline-block"
        >
          <el-input v-model="form.workspaceId" style="width: 200px" />
        </el-form-item>
        <el-form-item
          label="设备生产速率"
          label-width="150px"
          style="display: inline-block"
        >
          <el-input v-model="form.productionRate" style="width: 200px" />
        </el-form-item>
        <el-form-item
          label="空转识别"
          label-width="150px"
          style="display: inline-block"
        >
          <el-input-number
            v-model="form.idleDefine"
            style="width: 200px"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item
          label="停机识别"
          label-width="150px"
          style="display: inline-block"
        >
          <el-input-number
            v-model="form.shutdownDefine"
            style="width: 200px"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item
          label="超损不良原因"
          prop="printType"
          label-width="150px"
          style="display: inline-block"
        >
          <el-select
            v-model="form.damageReason"
            placeholder="请选择"
            style="width: 200px"
            multiple
          >
            <el-option
              v-for="item in lossCause"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="停机原因"
          prop="printType"
          label-width="150px"
          style="display: inline-block"
        >
          <el-select
            v-model="form.shutdownReason"
            placeholder="请选择"
            style="width: 200px"
            multiple
          >
            <el-option
              v-for="item in haltCause"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="空转原因"
          prop="printType"
          label-width="150px"
          style="display: inline-block"
        >
          <el-select
            v-model="form.idleReason"
            placeholder="请选择"
            style="width: 200px"
            multiple
          >
            <el-option
              v-for="item in idleCause"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="准备阶段事件"
          prop="printType"
          label-width="150px"
          style="display: inline-block"
        >
          <el-select
            v-model="form.readyEvent"
            placeholder="请选择"
            style="width: 200px"
            multiple
          >
            <el-option
              v-for="item in setoutEvent"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="保养内容" label-width="150px" prop="upkeepValue">
          <el-input
            v-model="form.upkeepValue"
            type="textarea"
            style="width: 59%"
          />
        </el-form-item>
        <el-form-item
          label="盒子ID"
          label-width="80px"
          style="display: inline-block"
        >
          <el-input v-model="form.boxCode" style="width: 150px" />
        </el-form-item>
        <el-form-item
          label="盒子类型"
          label-width="80px"
          style="display: inline-block"
        >
          <el-input v-model="form.text" style="width: 150px" />
        </el-form-item>
        <el-form-item
          label="控制程序"
          label-width="80px"
          style="display: inline-block"
        >
          <el-input v-model="form.text" style="width: 150px" />
        </el-form-item>
        <el-form-item
          label="存储位置"
          label-width="80px"
          style="display: inline-block"
        >
          <el-input v-model="form.text" style="width: 150px" />
        </el-form-item>
      </el-form>

      <div class="upImg">
        <el-tooltip
          class="item"
          effect="dark"
          content="上传设备图片"
          placement="top"
        >
          <el-upload
            ref="elupload"
            :action="baseUrl + '/oss/jpeg'"
            :headers="headers"
            list-type="picture-card"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
            :on-success="handleAvatarSuccess"
            :on-change="handleChange"
            :file-list="imgs"
            :limit="1"
            accept=".jpeg,.jpg,.gif,.png"
            :class="{ disabledUpload: disabledUp }"
          >
            <i class="el-icon-plus" />
          </el-upload>
        </el-tooltip>
        <div>
          <el-popover placement="bottom" width="200" trigger="click">
            <div><div ref="QRcode" id="qrcode"></div></div>
            <el-button type="text" slot="reference">查看二维码</el-button>
          </el-popover>
        </div>
        <el-dialog :visible.sync="dialogVisible" append-to-body>
          <img width="100%" :src="dialogImageUrl" alt="" />
        </el-dialog>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="crud.cancelCU"> 取消 </el-button>
        <el-button
          :loading="crud.status.cu === 2"
          type="primary"
          @click="affirm"
        >
          确认
        </el-button>
      </div>
    </el-dialog>

    <!-- 设备工艺弹窗 -->
    <processSelector
      v-if="processVisable"
      ref="prcstr"
      :mach-process-list="form.machProcessList"
      @finishProcessSelect="finishProcessSelect"
    />

    <!-- 公式编辑弹窗 -->
    <formulasEditor
      v-if="formulasEditorVisable"
      ref="formulasEditor"
      :formulas-data="formulas"
      :process-parameter="processParameter"
    />

    <!-- 多选物料 -->
    <el-dialog
      v-if="showMultiple"
      class="material-dialog multiple-material"
      title="选择物料"
      append-to-body
      :visible.sync="showMultiple"
      width="60%"
      lock-scroll
    >
      <material @reception="reception" :father-material="materialDtos" />
    </el-dialog>
  </div>
</template>

<script>
import EnumInterface from "@/api/enum";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import processSelector from "@/components/processSelector"; // 工艺选择组件
import { getToken } from "@/utils/auth";
import formulasEditor from "./formulasEditor";
import { form } from "@crud/crud";
import { getDepts } from "@/api/system/dept";
import { parseTime } from "@/utils/index";
import CRUD from "@crud/crud";
import {
  add,
  edit,
  getOperatorByMachType,
  getPrintDeviceType,
  getAfterDeviceType,
} from "@/api/base/machine";
import material from "@/components/material";
import QRCode from "qrcodejs2";

const defaultForm = {
  id: null,
  name: "",
  code: "",
  color: "",
  deptId: null, // 部门id
  rollLength: "", // 甩长
  groupType: "", // 设备类型
  image: "",
  machProcessList: [], //  工艺
  maxPrintLength: "",
  maxPrintWidth: "",
  minPrintLength: "",
  minPrintWidth: "",
  model: "", // 型号
  nextUpkeepBegin: "", // 下次保养开始时间
  nextUpkeepEnd: "", // 下次保养结束时间
  paperBite: "", // 纸张咬口
  plateBite: "", // 板材咬口
  plateLength: "", // 板材长度
  plateWidth: "", // 板材宽
  printOpen: "", // 开数
  printSurface: "", // 印面
  printType: null, // 印机类型
  purchaseDate: "", // 购入日期
  upkeepValue: "", // 保养内容
  enabled: true,
  text: "",
  finishLimit: true, // 是否顺序报工
  operatorIds: [], // 操作人id
  userList: [], // 操作人集合
  trappingDistance: "", // 陷印距离
  mainMachId: null,  //主设备
};
export default {
  components: {
    material,
    formulasEditor,
    processSelector,
    Treeselect,
  },
  mixins: [form(defaultForm)],
  props: {
    deviceType: {
      type: Array,
      required: true,
    },
    surface: {
      type: Array,
      required: true,
    },
    openNum: {
      type: Array,
      required: true,
    },
    printType: {
      type: Array,
      required: true,
    },
    lossCause: {
      type: Array,
      required: true,
    },
    haltCause: {
      type: Array,
      required: true,
    },
    idleCause: {
      type: Array,
      required: true,
    },
    setoutEvent: {
      type: Array,
      required: true,
    },
  },
  data() {
    var validateOpen = (rule, value, callback) => {
      if (
        this.form.groupType !== "POSTPRINT" &&
        this.form.groupType !== "FORMING"
      ) {
        if (value === "" || value === null) {
          callback(new Error("请输入开数"));
        }
      }
      callback();
    };
    const _that = this;
    const validUpkeepPeriod = (rule, value, callback) => {
      const reg = /^[1-9][0-9]*$/;
      if (!reg.test(value)) {
        return callback(new Error("请输入正整数"));
      } else {
        callback();
      }
    };
    return {
      // 当前任务的物料
      materialDtos: [],
      showMultiple: false,
      // 更周期
      periods: [
        {
          value: "周",
          label: "周",
        },
        {
          value: "月",
          label: "月",
        },
        {
          value: "季",
          label: "季",
        },
        {
          value: "年",
          label: "年",
        },
        {
          value: "自定义",
          label: "自定义",
        },
      ],
      activeName: "first",
      openFlag: true,
      depts: [],
      showRoll: false,
      // 公式编辑弹窗开关
      formulasEditorVisable: false,
      /* 设备模式下拉框数据源 */
      ownPrintType: [],
      // 用于存储每次打开编辑的公式
      formulas: "",
      // --------------------------------
      processVisable: false,
      // 如果选择的是印刷机就显示印刷机属性的判断标志
      printFlag: false,
      // 日期选择限制规则 true为禁用
      pickerOptions1: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        },
      },
      pickerOptions2: {
        selectableRange: "00:00:00-23:59:59",
        disabledDate(time) {
          if (_that.form.purchaseDate) {
            if (time.getTime() < Date.now() - 86400000) {
              return true;
            } else if (
              _that.form.nextUpkeepEnd &&
              time.getTime() > new Date(_that.form.nextUpkeepEnd).getTime()
            ) {
              return true;
            } else {
              return false;
            }
          } else {
            return true;
          }
        },
      },
      pickerOptions3: {
        selectableRange: "00:00:00-23:59:59",
        disabledDate(time) {
          if (_that.form.nextUpkeepBegin) {
            return (
              time.getTime() + 86400000 <
              new Date(_that.form.nextUpkeepBegin).getTime()
            );
          } else {
            return true;
          }
        },
      },
      // 要存入表单中的machProcessList
      tableData: [],
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      disabledUp: false,
      dialogVisible: false,
      // 上传后的图片
      imgs: [],
      // 预览框的图片路径
      dialogImageUrl: "",
      rules: {
        groupType: [
          { required: true, message: "请选择设备类型", trigger: "blur" },
        ],
        name: [{ required: true, message: "请输入设备名称", trigger: "blur" }],
        deptId: [{ required: true, message: "请选择部门", trigger: "blur" }],
        printOpen: [{ validator: validateOpen, trigger: "blur" }],
        purchaseDate: [
          { required: true, message: "请选择购入时间", trigger: "blur" },
        ],
        upkeepPeriod: [
          { required: true, message: "请输入保养周期", trigger: "blur" },
          { validator: validUpkeepPeriod, trigger: "blur" },
        ],
        color: [],
      },
      // 工艺参数
      processParameter: [],
      // 操作人
      operator: [],
      /* 根据设备模式显示单个or双个尺寸 */
      sizeJudge: true,
      //主设备下拉框数据
      mainMachType: [],
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  watch: {
    "form.groupType": {
      handler() {
        /* this.form.groupType === 'PRINT'
          ? (this.printFlag = true)
          : (this.printFlag = false) */
        if (this.form.groupType === "PRINT") {
          this.printFlag = true;
          // 当设备类型为印刷时  印色数必填且大于0
          this.$set(
            this.rules,
            'color',
            [{ required: true, message: "当设备为印刷时，印色数必须大于0", trigger: "blur" }]
          )
          this.printDeviceType();
        } else if (this.form.groupType === "POSTPRINT") {
          this.afterDeviceType();
          this.$set(this.rules,'color',[]);
          this.printFlag = false;
        } else {
          this.printFlag = false;
          this.$set(this.rules,'color',[]);
          this.ownPrintType = this.printType;
        }
        if (this.form.groupType) {
          this.getMainMachType(this.form.groupType);
        }
      },
    },
    "form.printType": {
      handler(val) {
        /* FLEXO 柔印 WEBFED卷筒 */
        this.form.printType === "WEBFED"
          ? (this.showRoll = true)
          : ((this.showRoll = false), (this.form.rollLength = ""));
        if (
          this.form.printType === "FLEXO" ||
          this.form.printType === "WEBFED"
        ) {
          this.sizeJudge = false;
          /* 状态为卷筒和柔印时 隐藏最大宽度和最小宽度 把字段清空 */
          this.form.minPrintWidth = "";
          this.form.maxPrintWidth = "";
        } else {
          this.sizeJudge = true;
        }
      },
    },
    "form.userList": {
      handler(val) {
        if (val && val.length > 0) {
          this.form.operatorIds = val.map((item) => item.id);
        } else {
          this.form.operatorIds = [];
        }
      },
      deep: true,
    },
    "form.id": {
      handler(val) {
        if (val) {
          let text = {
            id: this.form.id,
            // code: this.form.code,
            // model: this.form.model,
            // name: encodeURIComponent(this.form.name),
          };
          this.$nextTick(() => {
            this.$refs["QRcode"].innerHTML = "";
            this.qrcode(JSON.stringify(text));
          });
        }
      },
      deep: true,
    },
  },
  mounted() {
    this.loadDepts();
  },
  methods: {
    async getMainMachType(val) {
      const res = await EnumInterface.getMainMachType(val);
      if (res.success) {
        if (this.form.id) {
          const arr = res.data.content.filter(
            (item) => item.id !== this.form.id
          );
          this.mainMachType = arr;
        } else {
          this.mainMachType = res.data.content;
        }
      }
    },
    // 生成二维码
    qrcode(content) {
      let that = this;
      let qrcode = new QRCode("qrcode", {
        width: 175,
        height: 175, // 高度
        text: content, // 二维码内容
        render: "canvas", // 设置渲染方式（有两种方式 table和canvas，默认是canvas）
        background: "#000", // 背景色
        foreground: "#900", // 前景色
      });
    },
    [CRUD.HOOK.beforeSubmit]() {
      if (this.form.printOpen === "") {
        this.form.printOpen = null;
        this.form.printOpenDesc = null;
      }
    },
    [CRUD.HOOK.afterToCU]() {
      if (
        this.form.groupType !== "POSTPRINT" &&
        this.form.groupType !== "FORMING"
      ) {
        this.openFlag = false;
      } else {
        this.openFlag = true;
      }
    },
    /* 印刷时获取 */
    async printDeviceType() {
      const res = await getPrintDeviceType();
      if (res.success) {
        this.ownPrintType = this.initArray(res.data);
      }
    },
    /* 印后时获取 */
    async afterDeviceType() {
      const res = await getAfterDeviceType();
      if (res.success) {
        this.ownPrintType = this.initArray(res.data);
        this.form.printType = "";
      }
    },
    affirm() {
      if (!this.form.image) {
        this.form.image =
          this.form.imgList && this.form.imgList.length > 0
            ? this.form.imgList[0]
            : null;
      }
      // 当设备类型为印刷时  印色数必填且大于0
      if (this.form.groupType == 'PRINT') {
        if (this.form.color == 0 || !this.form.color || this.form.color == ''|| this.form.color == null) {
          this.$message.warning('当设备类型为印刷时,印色数必填且大于0！')
          return;
        }
      }
      // this.crud.submitCU();
      if (this.form.id && this.form.id != '') {
        edit(this.form).then (res => {
          if (res.success) {
            this.crud.resetForm();
            this.crud.editSuccessNotify();
            this.$emit('refresh');
            this.crud.cancelCU();
          }
        })
      } else {
        add(this.form).then (res => {
          if (res.success) {
            this.crud.resetForm();
            this.crud.addSuccessNotify();
            this.$emit('refresh');
            this.crud.cancelCU();
          }
        })
      }
    },
    // 拼接数组
    initArray(data) {
      const e = data;
      const list = [];
      // 拆分枚举，拼接成数组
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key];
        list.push(obj);
      }
      return list;
    },
    async loadDepts() {
      const res = await getDepts({ size: 1000 });
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => {
          this.loadSupDepts(item);
        });
      }
    },
    // 获取部门子数据
    loadSupDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    // getSupDepts(deptId) {
    //   getDeptSuperior(deptId).then(res => {
    //     const data = res.data.content.content
    //     this.buildDepts(data)
    //     this.depts = data
    //   })
    // },

    // buildDepts(depts) {
    //   depts.forEach(data => {
    //     if (data.children) {
    //       this.buildDepts(data.children)
    //     }
    //     if (data.hasChildren && !data.children) {
    //       data.children = null
    //     }
    //   })
    // },

    // 嵌入公式--将编辑好的公式保存到指定的行，列
    setFormulas(data, row, column) {
      // data = data.replace(/\s+/g, '')
      data = data.replace(/^\s+|\s+$/g, "");
      row[column.property] = data;
    },

    // 点击公式编辑按钮打开公式编辑框：需要判断当前行当前列的公式是否为空--条件：行号，列号
    openInputDialog(row, column) {
      row[column.property] === ""
        ? (this.formulas = "")
        : (this.formulas = row[column.property]);
      this.formulasEditorVisable = true;
      this.$nextTick(function () {
        this.$refs.formulasEditor.initData(row, column);
        this.$refs.formulasEditor.title = column.label + "公式编辑";
      });
      // 获取工艺编辑公式参数
      this.crud.crudMethod
        .queryProcessParameter(this.form.groupType)
        .then((res) => {
          if (res.success) {
            this.processParameter = res.data.content;
          }
        });
    },

    // 表单中的表格工艺移除操作
    delProcess(row) {
      this.form.machProcessList = this.form.machProcessList.filter((item) => {
        return item.processId !== row.processId;
      });
    },

    // 设备工艺选择完毕后改变表单中的machProcessList
    finishProcessSelect(list) {
      this.form.machProcessList = list;
      this.processVisable = false;
    },

    // 打开工艺选择弹窗
    openProcessDialog() {
      this.processVisable = true;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(this.form.groupType);
      });
    },
    // 添加配件
    reception(val) {
      console.log("val", val);
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
        const arr = [];
        val.forEach((item) => {
          arr.push({
            materialSize: item.size,
            materialUnit: item.unit,
            code: item.code,
            weight: item.weight,

            materialId: item.materialId,
            materialName: item.name,
            period: item.period,
            value: item.value,
            machineId: this.form.id,
          });
        });
        this.form.machineAccessoriesDtoList = arr;
        this.showMultiple = false;
      }
    },
    addParts() {
      this.showMultiple = true;
      if (this.form.machineAccessoriesDtoList.length) {
        this.materialDtos = this.form.machineAccessoriesDtoList.map((item) => {
          return {
            name: item.materialName,
            size: item.materialSize,
            unit: item.materialUnit,
            code: item.code,
            weight: item.weight,
            materialId: item.materialId,
            period: item.period,
            value: item.value,
          };
        });
      }
    },
    delParts(row, index) {
      if (row.id) {
        const index = this.form.machineAccessoriesDtoList.findIndex(
          (i) => i.id == row.id
        );
        this.form.machineAccessoriesDelList.push(
          this.form.machineAccessoriesDtoList[index].id
        );
        this.form.machineAccessoriesDtoList.splice(index, 1);
      } else {
        this.form.machineAccessoriesDtoList.splice(index, 1);
      }
    },

    valChange(e) {
      console.log('e', e);
      e === "PRINT" ? (this.printFlag = true) : (this.printFlag = false);
      if (
        this.form.groupType !== "POSTPRINT" &&
        this.form.groupType !== "FORMING"
      ) {
        this.openFlag = false;
      } else {
        this.openFlag = true;
      }
    },

    // 限制图添加按钮
    handleChange(file, fileList) {
      this.disabledUp = fileList.length >= 1;
    },

    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      this.imgs = fileList;
      this.form.image = res.data.content;
    },

    // 删除图片
    async handleRemove(file, fileList) {
      this.form.image = null;
      this.imgs = fileList;
      this.disabledUp = fileList.length >= 1;
    },

    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 下次保养开始时间获取焦点时
    beginTimeFocus(data) {
      if (this.form.nextUpkeepEnd) {
        const res = this.form.nextUpkeepEnd.slice(
          this.form.nextUpkeepEnd.indexOf(":") - 2
        );
        data.pickerOptions.selectableRange = `00:00:00-${res}`;
      } else {
        data.pickerOptions.selectableRange = "00:00:00-23:59:59";
      }
    },
    // 下次保养结束时间获取焦点时
    endTimeFocus(data) {
      if (this.form.nextUpkeepBegin) {
        const res = this.form.nextUpkeepBegin.slice(
          this.form.nextUpkeepBegin.indexOf(":") - 2
        );
        data.pickerOptions.selectableRange = `${res}-23:59:59`;
      } else {
        data.pickerOptions.selectableRange = "00:00:00-23:59:59";
      }
    },
    // 自动计算保养结束时间
    autoEndTime() {
      if (this.form.nextUpkeepBegin && this.form.upkeepPeriod) {
        const res =
          new Date(this.form.nextUpkeepBegin).getTime() +
          this.form.upkeepPeriod * 24 * 60 * 60 * 1000;
        this.form.nextUpkeepEnd = parseTime(res);
      } else {
        return;
      }
    },
    // 获取操作人
    async getOperator(groupType = this.form.groupType || null) {
      const res = await getOperatorByMachType(groupType);
      if (res.success) {
        this.operator = res.data.content;
      }
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.process_table {
  width: 95%;
  margin-bottom: 15px;

  .table_header {
    height: 30px;
    line-height: 30px;
    padding-left: 30px;

    span {
      font-weight: 700;
      font-size: 14px;
      color: #606266;
      margin-right: 10px;
    }
  }

  .table_con {
    border: 1px solid #dfe6ec;
    border-bottom: none;
    margin-top: 10px;
  }
}

.upImg {
  position: absolute;
  right: 150px;
  top: 84px;
}
</style>
<style>
.upImg .el-upload--picture-card {
  /* width: 120px;
    height: 120px;
    line-height: 132px; */
}

.upImg .el-upload-list__item {
  /*  width: 120px;
    height: 120px; */
}

.upImg .disabledUpload .el-upload--picture-card {
  display: none !important;
}
</style>
