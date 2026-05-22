<template>
  <div class="app-container">
    <!-- 左侧工艺/机器 -->
    <div v-loading="saveSortLoading" class="process-machine">
      <div class="process-check">
        设备
        <!-- <el-checkbox v-model="processDisabled">显示已停用</el-checkbox> -->
      </div>
      <div class="process-tree">
        <el-tree
          v-loading="loading"
          :load="queryProcessTypeByGroup"
          lazy
          style="max-height: 76vh; padding: 5px 0; overflow: auto"
          :props="defaultProps"
          :expand-on-click-node="true"
          accordion
          node-key="id"
          @node-click="processClick"
        >
          <!-- 自定义树节点 -->
          <!-- eslint-disable-next-line vue/no-template-shadow -->
          <span slot-scope="{ node, data }" class="slot_tree_node">
            <span>
              {{ node.label }}
            </span>
            <el-tag
              v-show="!data.enabled"
              class="disable_txt"
              type="danger"
              size="mini"
              >已停用</el-tag
            >
            <!-- <span v-show="node.isEdit">
              <el-input
                :ref="'slotTreeInput'+data.id"
                v-model="node.name"
                class="slot-t-input"
                size="mini"
                autofocus
                :placeholder="node.label"
                @blur.stop="NodeBlur(node, data)"
                @keyup.enter.native="NodeBlur(node, data)"
              />
            </span> -->
          </span>
        </el-tree>
      </div>
    </div>
    <div class="print-main">
      <!--工具栏-->
      <div class="head-container print">
        <eHeader
          :permission="permission"
          :duce-state="duceState"
          :table-column="tableColumn"
          @beforeReset="
            () => {
              currentMachine = '';
              preNode.isCurrent = false;
              preNode = {};
            }
          "
        />
        <crudOperation :permission="permission">
          <div slot="right">
            <el-dropdown style="vertical-align: middle">
              <el-button
                class="filter-item"
                size="mini"
                type="success"
                icon="el-icon-folder-checked"
              >
                批量操作
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    :disabled="tableSelected.length === 0"
                    size="mini"
                    @click="handleSplit(1)"
                    >拆分</el-button
                  >
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    :loading="mergeLoading"
                    :disabled="tableSelected.length < 2"
                    size="mini"
                    @click="handleMerge"
                    >合并</el-button
                  >
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    :disabled="
                      tableSelected.length === 0 || crud.query.hasPlan === '0'
                    "
                    size="mini"
                    @click="taskLock"
                    >锁定
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    :disabled="
                      tableSelected.length === 0 || crud.query.hasPlan === '0'
                    "
                    size="mini"
                    @click="unTaskLock"
                    >解锁
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    :disabled="
                      tableSelected.length === 0 || crud.query.hasPlan === '0'
                    "
                    size="mini"
                    :loading="backTaskLoading"
                    @click="backTask"
                    >驳回
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    :disabled="tableSelected.length !== 1"
                    class="filter-item"
                    size="mini"
                    @click="gantWork(tableSelected[0])"
                  >
                    甘特
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    :disabled="tableSelected.length !== 1"
                    class="filter-item"
                    size="mini"
                    @click="handleEmergent(tableSelected[0], 'DEL')"
                  >
                    终止
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    size="mini"
                    @click="handleDelivery"
                    >变更交期
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    size="mini"
                    :loading="loading"
                    @click="showPanel"
                    >查看负载
                  </el-button>
                </el-dropdown-item>
                <!-- <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    size="mini"
                    @click="isShowMt = true"
                    >物料计划
                  </el-button>
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    size="mini"
                    @click="isShowOt = true"
                    >外协计划
                  </el-button>
                </el-dropdown-item> -->
                <el-dropdown-item>
                  <el-button
                    type="text"
                    style="width: 80px"
                    class="filter-item"
                    size="mini"
                    :disabled="tableSelected.length === 0"
                    @click="showMaterialState = true"
                    >到料状态
                  </el-button>
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <el-cascader
              ref="cascader"
              v-model="msVal"
              :disabled="currentMachine === '' || crud.query.hasPlan === '0'"
              class="filter-item"
              placeholder="移动"
              style="width: 120px"
              :options="msOptions"
              clearable
              size="mini"
              @visible-change="(v) => visibleChange(v, 'cascader')"
            />
            <!-- 排序筛选 -->
            <el-select
              ref="storSelect"
              v-model="sort"
              size="small"
              style="width: 130px; position: relative"
              placeholder="默认排序"
              class="filter-item"
              @change="sortChange(false)"
            >
              <el-option
                v-for="(item, index) in sortOptions"
                :key="item.value"
                :label="item.label"
                :class="index === sortOptions.length - 1 ? 'sortSelect' : ''"
                :value="item.value"
                @click.native="optionClick"
              />
              <div class="selectBtn">
                <el-button
                  style="width: 50px"
                  class="filter-item"
                  size="mini"
                  @click="sortChange(true)"
                >
                  查看
                </el-button>
                <el-button
                  style="width: 50px"
                  class="filter-item"
                  size="mini"
                  :disabled="
                    (crud.query.hasPlan !== '1' &&
                      crud.query.hasPlan !== '2') ||
                    (crud.query.gmtCreate && crud.query.gmtCreate.length > 0) ||
                    !currentMachine
                  "
                  @click="selectSave"
                >
                  保存
                </el-button>
              </div>
            </el-select>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              icon="el-icon-document-checked"
              :loading="saveSortLoading"
              :disabled="
                (crud.query.hasPlan !== '1' && crud.query.hasPlan !== '2') ||
                (crud.query.gmtCreate && crud.query.gmtCreate.length > 0) ||
                !currentMachine
              "
              @click="saveSort"
            >
              保存排序
            </el-button>
            <el-button
              class="filter-item"
              icon="el-icon-thumb"
              :disabled="
                crud.query.hasPlan === '0' || tableSelected.length === 0
              "
              size="mini"
              type="success"
              @click="handleMagneton('机台调度', 1)"
              >机台调度</el-button
            >
            <el-button
              class="filter-item"
              :disabled="
                crud.query.hasPlan !== '0' || tableSelected.length === 0
              "
              size="mini"
              icon="el-icon-circle-plus-outline"
              type="warning"
              @click="handleMagneton('排入', 1)"
              >排入
            </el-button>
            <el-popover
              v-model="submitForm.submitShow"
              placement="bottom"
              trigger="manual"
            >
              <el-button
                icon="el-icon-circle-check"
                slot="reference"
                style="vertical-align: middle"
                :disabled="
                  tableSelected.length === 0 ||
                  crud.query.hasPlan === '0' ||
                  crud.query.hasPlan === '2'
                "
                type="danger"
                size="mini"
                @click="submitTime"
                >提交</el-button
              >
              <el-form
                ref="submitForm"
                :model="submitForm"
                :rules="submitFormRules"
                label-width="80px"
              >
                <el-form-item label="排程时间" prop="submitTime">
                  <el-date-picker
                    v-model="submitForm.submitTime"
                    type="datetime"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="选择日期时间"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-form>
              <div style="display: flex; justify-content: center">
                <el-button
                  class="filter-item"
                  size="mini"
                  type="danger"
                  :loading="planSubmitLoading"
                  @click="planSubmit"
                  >确定
                </el-button>
                <!-- <el-button
                  class="filter-item"
                  size="mini"
                  type="info"
                  :disabled="tableSelected.length === 0"
                  :loading="mesTestLoading"
                  @click="showMesTestData"
                  >推送预览
                </el-button>

                <el-button
                  class="filter-item"
                  size="mini"
                  type="primary"
                  :loading="pushMesLoading"
                  @click="pushMesData"
                  >推送到MES
                </el-button> -->
                <el-button
                  plain
                  @click="
                    () => {
                      submitForm.submitTime = '';
                      submitForm.submitShow = false;
                    }
                  "
                  >取消</el-button
                >
              </div>
            </el-popover>
            <!-- 列表操作按钮开始-->
            <el-button
              icon="el-icon-warning-outline"
              class="filter-item"
              type="success"
              :disabled="
                tableSelected.length !== 1
                  ? true
                  : tableSelected[0].planEmergState === 'STOP'
              "
              size="mini"
              @click="handleEmergent(tableSelected[0], 'URGENT')"
            >
              {{
                tableSelected.length !== 1
                  ? "加急"
                  : tableSelected[0].planEmergState === "URGENT"
                  ? "取消加急"
                  : "加急"
              }}
            </el-button>
            <el-dropdown
              trigger="click"
              @command="handleEmergent(tableSelected[0], 'STOP', $event)"
            >
              <el-button
                icon="el-icon-warning-outline"
                type="success"
                class="filter-item"
                :disabled="
                  tableSelected.length !== 1
                    ? true
                    : tableSelected[0].planEmergState === 'URGENT'
                "
                size="mini"
              >
                {{
                  tableSelected.length !== 1
                    ? "挂起"
                    : tableSelected[0].planEmergState === "STOP"
                    ? "取消挂起"
                    : "挂起"
                }}
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item :command="false">整单</el-dropdown-item>
                <el-dropdown-item :command="true">工艺</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <el-dropdown @command="scheduleStateChange">
              <el-button
                class="filter-item"
                size="mini"
                type="primary"
                icon="el-icon-tickets"
                >排程报告</el-button
              >
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="工单排程">工单排程</el-dropdown-item>
                <el-dropdown-item command="工序排程">工序排程</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <el-button
              class="filter-item"
              :disabled="tableSelected.length === 0"
              size="mini"
              type="primary"
              icon="el-icon-folder-opened"
              @click="handlOut"
              >外协</el-button
            >
            <el-button
              :disabled="crud.query.hasPlan === '0' || !crud.query.machId"
              class="filter-item"
              size="mini"
              type="primary"
              :loading="downLoading"
              @click="handleDownload"
              icon="el-icon-upload2"
              >导出
            </el-button>

            <el-dropdown @command="handleCommand">
              <el-button
                type="primary"
                size="mini"
                class="filter-item"
                v-permission="['admin', 'printProcessSch:excel']"
              >
                Excel任务导入导出
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="Excel任务导入">
                  Excel任务导入
                </el-dropdown-item>
                <el-dropdown-item command="Excel任务导出模板">
                  Excel任务导出模板
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <!-- <el-button
              class="filter-item"
              size="mini"
              type="warning"
              :loading="mesPushPreviewLoading"
              @click="handleMesDataSync"
            >
              MES数据报工测试
            </el-button> -->

            <el-upload
              accept=".xlsx, .xls"
              :action="baseUrl + '/mes/work-plan/importExcel'"
              :headers="headers"
              :on-success="handleAvatarSuccess"
              :on-error="handleError"
              :show-file-list="false"
              v-show="false"
              class="upload-resource"
            >
            </el-upload>

            <el-button
              :disabled="crud.query.hasPlan === '0' || !crud.query.machId"
              class="filter-item"
              size="mini"
              type="primary"
              :loading="printLoading"
              @click="printList"
              icon="el-icon-printer"
              >打印
            </el-button>
            <el-select
              v-if="crud.query.hasPlan == 0"
              v-model="crud.query.originallyMachId"
              placeholder="预排设备"
              class="filter-item"
              style="width: 112px"
              clearable
              @change="crud.toQuery"
            >
              <el-option
                v-for="item in originallyMachNameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
            <el-checkbox v-model="allPlan" @change="allPlanChange"
              >加载所有</el-checkbox
            >
          </div>
        </crudOperation>
        <!-- <columnEditor
          slot="planTableColumn"
          :table-column="tableColumn"
          icon="el-icon-s-tools"
        /> -->
        <!-- 排程因子 -->
        <el-row>
          <template v-for="(item, index) in layOut.layoutDetailsDtos">
            <el-col
              v-if="item.visible"
              :key="index"
              :span="item.width"
              style="padding-right: 10px; margin-bottom: 5px"
            >
              <el-input
                v-if="item.inputType == 'input'"
                v-model="crud.query[item.fieldName]"
                :placeholder="item.label"
              />
              <el-select
                v-else-if="
                  item.inputType === 'select' ||
                  item.inputType === 'multi-select'
                "
                v-model="crud.query[item.fieldName]"
                style="width: 100%"
                :placeholder="item.label"
                clearable
                :multiple="item.inputType === 'multi-select'"
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-col>
          </template>
        </el-row>
      </div>
      <!--表格渲染-->
      <!-- :height="tableHeight" -->
      <el-table
        ref="table"
        v-loading="crud.loading"
        :data="crud.data"
        :highlight-current-row="true"
        row-key="id"
        max-height="480"
        style="width: 100%"
        @current-change="getRouting"
        @select="pinSelect"
        @selection-change="tableSelectedChange"
      >
        <el-table-column type="selection" fixed="left" />
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            :show-overflow-tooltip="item.field !== 'enabled'"
          >
            <template slot-scope="scope">
              <!-- 全景 -->
              <el-button
                v-if="item.field === '全景'"
                type="text"
                icon="el-icon-tickets"
                @click="toFullView(scope.row)"
              />
              <!-- sop -->
              <el-button
                v-else-if="item.field === 'sop'"
                type="text"
                icon="el-icon-help"
                @click="lookSop(scope.row)"
              />
              <span
                v-else-if="
                  item.field === 'planEmergStateDesc' &&
                  scope.row.planEmergState === 'URGENT'
                "
                :style="{ color: 'red' }"
              >
                <!-- {{ scope.row.emergStateDesc }}{{ scope.row.emergRemark }} -->
                {{ scope.row.planEmergStateDesc }}{{ scope.row.planRemark }}
              </span>
              <span
                v-else-if="
                  item.field === 'planEmergStateDesc' &&
                  scope.row.planEmergState === 'STOP'
                "
                :style="{ color: 'red' }"
              >
                <!-- {{ scope.row.emergStateDesc }}{{ scope.row.emergRemark }} -->
                {{ scope.row.planEmergStateDesc }}{{ scope.row.planRemark }}
              </span>
              <span
                v-else-if="
                  item.field === 'planEmergStateDesc' &&
                  scope.row.planEmergState === 'NORMAL'
                "
                style="color: #13ce66"
              >
                <!-- {{ scope.row.emergStateDesc }} -->
                {{ scope.row.planEmergStateDesc }}
              </span>
              <span
                v-else-if="item.field === 'prevProduceStateDesc'"
                :style="{ color: scope.row.color }"
              >
                {{ scope.row.prevProduceStateDesc }}
              </span>
              <span
                v-else-if="item.field === 'limitDifference'"
                :style="{
                  color: scope.row.limitDifference
                    ? scope.row.limitDifference.includes('+')
                      ? '#78bb7b'
                      : 'red'
                    : '#606266',
                }"
                style="font-size: 16px"
              >
                <i class="el-icon-timer" />
                {{ scope.row.limitDifference }}
              </span>
              <span
                v-else-if="item.field === 'locked'"
                :style="{ color: scope.row.locked ? 'red' : '#13ce66' }"
                style="font-size: 16px"
              >
                <i :class="scope.row.locked ? 'el-icon-lock' : ' '" />
              </span>
              <span
                v-else-if="item.field === 'paradoxDesc'"
                :style="{
                  color:
                    scope.row.paradox < 0
                      ? 'red'
                      : scope.row.paradox === 0
                      ? '#606266'
                      : '#78bb7b',
                }"
                style="font-size: 16px"
              >
                <i class="el-icon-timer" />
                {{ scope.row.paradoxDesc }}
              </span>
              <span
                v-else-if="item.field === 'deliveryWarn'"
                :style="{
                  color:
                    scope.row.deliveryWarn < 0
                      ? 'red'
                      : scope.row.deliveryWarn === 0
                      ? '#F3A42C'
                      : 'green',
                }"
              >
                {{ scope.row.deliveryWarnDesc }}
              </span>
              <span
                v-else-if="
                  item.field === 'frontC' ||
                  item.field === 'frontSc' ||
                  item.field === 'backC' ||
                  item.field === 'backSc'
                "
              >
                {{ scope.row[scope.column.property] | colorFilter }}
              </span>
              <span v-else-if="item.field === 'unionProcessNames'">
                {{ scope.row[scope.column.property] | unionProcessNamesFilter }}
              </span>
              <span v-else>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <!-- 弥补列数的空列 -->
        <el-table-column />
      </el-table>
      <!--分页组件-->
      <pagination
        v-show="crud.query.hasPlan === '0'"
        :page-sizes="[10, 20, 30, 40, 50, 100, 500, 1000]"
      />
      <!-- 交期看板 -->
      <delivery-time
        :all-total="allTotal"
        :show-delivery-time="showDeliveryTime"
        :delivery-data="deliveryData"
      />
      <!--表单渲染-->
      <!-- <eForm  /> -->
      <!-- 拆分 -->
      <split
        :show-split.sync="showSplit"
        :split-data="splitData"
        @handleSplit="handleSplit"
      />
      <!-- 外协 -->
      <template v-if="showOutDetail">
        <out-detail
          :show-out-detail.sync="showOutDetail"
          :temporary="true"
          :import-flag="false"
          :detailmainform="outData"
          title="新增外协"
          @refresh="addRefresh"
        />
      </template>
      <!-- 机台调度 排入 部分排入三合一 -->
      <change-machine
        :title="magnetonTitle"
        :show-change-machine.sync="showMagneton"
        :selections="magnetonData"
        work-group="PRINT"
        @receive="handleMagneton"
      />
      <!-- 加急挂起原因弹框 -->
      <el-dialog
        class="emergent-dialog"
        append-to-body
        :title="emergent.title"
        :visible.sync="emergent.show"
        width="30%"
        top="30vh"
        :close-on-click-modal="false"
      >
        <el-input
          v-model="emergent.value"
          type="textarea"
          :placeholder="emergent.placeholder"
        />
        <span slot="footer" class="dialog-footer">
          <el-button @click="emergent.show = false">取 消</el-button>
          <el-button
            :loading="diaLoading"
            type="primary"
            @click="handleEmergent(null, 'submit')"
            >确 定</el-button
          >
        </span>
      </el-dialog>
      <!-- 物料计划弹框 -->
      <template v-if="isShowMt">
        <material-task
          :is-show-mt.sync="isShowMt"
          :table-selected="tableSelected"
          work-group="PRINT"
        />
      </template>
      <!-- 外协计划弹框 -->
      <template v-if="isShowOt">
        <out-task :is-show-ot.sync="isShowOt" />
      </template>
      <!-- 变更交期 -->
      <change-delivery
        :show-change-delivery.sync="showChangeDelivery"
        :change-delivery-data="changeDeliveryData"
        @refresh="crud.refresh"
      />
      <!-- sop -->
      <sopDialog ref="sopDialog" :show-mes-save="true" :read-only="false" />
      <!-- 到料状态 -->
      <template v-if="showMaterialState">
        <materialState
          :table-selected="tableSelected"
          work-group="PRINT"
          :show-schedule-report.sync="showMaterialState"
        />
      </template>
      <!-- 底部 -->
      <div class="route-bottom" v-if="routing">
        <!-- 工艺路线 -->
        <div class="routing">
          <div class="top">
            <div class="left">工单号:{{ workCode }}</div>
            <div class="right">
              <el-select
                v-model="routingAcitve"
                placeholder="请选择"
                clearable
                @change="routingAcitveChange"
              >
                <el-option
                  v-for="item in routingOptions"
                  :key="item.label"
                  :label="item.label"
                  :value="item.label"
                >
                  <div class="option-all">
                    <div>
                      <span>{{ item.label }}</span>
                    </div>
                    <div>
                      <span
                        :class="
                          item.color == '0'
                            ? 'noStart'
                            : item.color == '1'
                            ? 'half'
                            : 'finished'
                        "
                      >
                        {{ item.confirmProcess + "/" + item.allProcess }}
                      </span>
                    </div>
                  </div>
                </el-option>
              </el-select>
              <el-button @click="routing = false">关闭</el-button>
            </div>
          </div>
          <div class="component">
            <!-- 部件相关工艺路线 -->
            <div v-show="routingAcitve === null || routingAcitve === ''">
              <p>{{ relevantPartsRouting.partName }}:</p>
              <ul>
                <li
                  v-for="(item, index) in relevantPartsRouting.processFlows"
                  :key="index"
                >
                  <div
                    class="pathLiBox"
                    :style="{
                      backgroundColor:
                        item.produceState === 'FINISH'
                          ? '#a1c594'
                          : item.produceState === 'HALF'
                          ? 'orange'
                          : '#d2d2d2',
                    }"
                  >
                    <div class="pathLeftItem">
                      {{ item.processName }}
                    </div>
                    <div class="pathRightItem">
                      <p>{{ item.start }}</p>
                      <p>{{ item.end }}</p>
                    </div>
                  </div>

                  <i
                    v-show="
                      index !== relevantPartsRouting.processFlows.length - 1
                    "
                    class="el-icon-arrow-right"
                  />
                </li>
              </ul>
            </div>
            <!-- 全部工艺路线 -->
            <div v-show="routingAcitve && routingAcitve !== '成型'">
              <p>{{ irrelevantPartsRouting.partName }}:</p>
              <ul>
                <li
                  v-for="(item, index) in irrelevantPartsRouting.processFlows"
                  :key="index"
                >
                  <div
                    class="pathLiBox"
                    :style="{
                      backgroundColor:
                        item.produceState === 'FINISH'
                          ? '#a1c594'
                          : item.produceState === 'HALF'
                          ? 'orange'
                          : '#d2d2d2',
                    }"
                  >
                    <div class="pathLeftItem">
                      {{ item.processName }}
                    </div>
                    <div class="pathRightItem">
                      <p>{{ item.start }}</p>
                      <p>{{ item.end }}</p>
                    </div>
                  </div>
                  <i
                    v-show="
                      index !== irrelevantPartsRouting.processFlows.length - 1
                    "
                    class="el-icon-arrow-right"
                  />
                </li>
              </ul>
            </div>
            <!-- 工单工艺路线 -->
            <div v-show="routingAcitve === '成型'">
              <p>成型:</p>
              <ul>
                <li
                  v-for="(item, index) in workOrderRouting.processFlows"
                  :key="index"
                >
                  <div
                    class="pathLiBox"
                    :style="{
                      backgroundColor:
                        item.produceState === 'FINISH'
                          ? '#a1c594'
                          : item.produceState === 'HALF'
                          ? 'orange'
                          : '#d2d2d2',
                    }"
                  >
                    <div class="pathLeftItem">
                      {{ item.processName }}
                    </div>
                    <div class="pathRightItem">
                      <p>{{ item.start }}</p>
                      <p>{{ item.end }}</p>
                    </div>
                  </div>
                  <i
                    v-show="index !== workOrderRouting.processFlows.length - 1"
                    class="el-icon-arrow-right"
                  />
                </li>
              </ul>
            </div>
          </div>
        </div>
        <!-- 图片 -->
        <div class="route-img">
          <div class="route-img-top">
            <el-select v-model="imgType" placeholder="请选择" clearable>
              <el-option
                v-for="item in imgTypeList"
                :key="item.label"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
            <el-button @click="routing = false">关闭</el-button>
          </div>
          <!-- 图片列表 -->
          <div class="route-img-bottom" v-if="imgType == 'IMAGE'">
            <p style="color: #5d5d6c; font-size: 12px">
              图片预览
              <span
                class="open-download"
                v-if="imgOtherList.length > 0"
                @click="openDownload"
              >
                (<span>部分图片格式无法预览，请点击此处进行下载</span>)
              </span>
            </p>
            <div v-if="imgList.length == 0">
              <div class="img-position" style="position: relative">
                <span style="position: absolute; top: 45%; margin-left: 48%"
                  >无</span
                >
              </div>
            </div>
            <div v-if="imgList.length == 1">
              <div class="img-position" @click="showImg">
                <img :src="imgList[0].path" alt="双击放大" />
              </div>
            </div>
            <div v-if="imgList.length > 1">
              <div class="img-position" @dblclick="showImg">
                <el-carousel :interval="5000" arrow="never">
                  <el-carousel-item v-for="item in imgList" :key="item.id">
                    <img :src="item.path" alt="双击放大" />
                  </el-carousel-item>
                </el-carousel>
              </div>
            </div>
          </div>
          <!-- pdf列表 -->
          <div class="route-img-bottom" v-if="imgType == 'PDF'">
            <p style="color: #5d5d6c; font-size: 12px">
              文件预览(可点击对应文件浏览)
            </p>
            <div>
              <div v-for="(item, index) in pdfList" :key="index">
                <div class="pdf-open">
                  <span @click="openPDF(item.path)"
                    >{{ index + 1 }}:{{ item.name }}</span
                  >
                </div>
              </div>
            </div>
          </div>
          <!-- 刀模图片 -->
          <div class="route-img-bottom" v-if="imgType == 'DIE'">
            <p style="color: #5d5d6c; font-size: 12px">
              图片预览
              <span
                class="open-download"
                v-if="dieOtherList.length > 0"
                @click="openDownload"
              >
                (<span>部分图片格式无法预览，请点击此处进行下载</span>)
              </span>
            </p>
            <div v-if="dieList.length == 0">
              <div class="img-position" style="position: relative">
                <span style="position: absolute; top: 45%; margin-left: 48%"
                  >无</span
                >
              </div>
            </div>
            <div v-if="dieList.length == 1">
              <div class="img-position" @click="showImg">
                <img :src="dieList[0].path" alt="双击放大" />
              </div>
            </div>
            <div v-if="dieList.length > 1">
              <div class="img-position" @click="showImg">
                <el-carousel :interval="5000" arrow="never">
                  <el-carousel-item v-for="item in dieList" :key="item">
                    <img :src="item.path" alt="双击放大" />
                  </el-carousel-item>
                </el-carousel>
              </div>
            </div>
          </div>
          <!-- 其他列表 -->
          <div class="route-img-bottom" v-if="imgType == 'OTHER'">
            <p style="color: #5d5d6c; font-size: 12px">
              图片预览
              <span
                class="open-download"
                v-if="otOtherList.length > 0"
                @click="openDownload"
              >
                (<span>部分图片格式无法预览，请点击此处进行下载</span>)
              </span>
            </p>
            <div v-if="otherList.length == 0">
              <div class="img-position" style="position: relative">
                <span style="position: absolute; top: 45%; margin-left: 48%"
                  >无</span
                >
              </div>
            </div>
            <div v-if="otherList.length == 1">
              <div class="img-position" @click="showImg">
                <img :src="otherList[0].path" alt="双击放大" />
              </div>
            </div>
            <div v-if="otherList.length > 1">
              <div class="img-position" @click="showImg">
                <el-carousel :interval="5000" arrow="never">
                  <el-carousel-item v-for="item in otherList" :key="item.id">
                    <img :src="item.path" alt="双击放大" />
                  </el-carousel-item>
                </el-carousel>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { debounce, formatDate, parseTime } from "@/utils";
import columnEditor from "@/components/ColumnEditor";
import sopDialog from "@/views/product/work/module/sopDialog";
import { initData } from "@/api/data";
import loadChart from "@/components/Echarts/load.vue";
import OutDetail from "@/components/OutDetail";
import changeMachine from "@/components/changeMachine";
import MaterialTask from "@/components/MaterialTask";
import OutTask from "@/components/OutTask";
import Split from "../components/split.vue";
import materialState from "../components/materialState";
import deliveryTime from "../components/deliveryTime.vue";
import scheduleReport from "@/components/schedule/index.vue";
import processScheduleReport from "@/components/processScheduleReport/index.vue";
import changeDelivery from "../components/changeDelivery.vue";
import eHeader from "./module/header";
import imgPreview from "../components/imgPreview";
import downloadFiles from "../components/downloadFile";
import workOption from "@/api/production/workSheet";
import { getDuceState } from "@/api/base/workModel";
import eForm from "./module/form";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import udOperation from "@crud/UD.operation";
import { print } from "@/utils/index";
import {
  planSchTablePrint,
  planSplit,
  planOut,
  processChangeMachine,
  processInto,
  cancelOption,
  option,
  delPRINT,
  saveSort,
  planSchMove,
  planSchLock,
  planSchUnLock,
  queryWorkGante,
  rejectPlan,
  lazyLoad,
  downloadPlanSch,
  mergePlan,
  Submit,
  BySaveSort,
  printlazyLoad,
  saveMachPlans,
  getWork,
  sopModify,
  ZhishenbaoDocking,
  SetBySetEnum,
  getSource,
  workPlanDownload,
  failExcel,
  getMesTasksByPlanIds,
  testFetchMesData,
  pushMesTasks,
} from "@/api/production/plan";
import { getSelectData } from "@/utils/configuration.js";
import { queryByProcessTypeId } from "@/api/base/machine";
import { queryProcessTypeByGroup } from "@/api/base/processType";
import {
  getChildByProcessId,
  getComponentRouting,
  getWorkOrderRouting,
} from "@/api/base/process";
import Sortable from "sortablejs"; // 表格排序插件
import { downloadFile } from "@/utils/index";
export default {
  name: "ProcessPrint",
  components: {
    columnEditor,
    eHeader,
    imgPreview,
    downloadFiles,
    // eForm,
    crudOperation,
    pagination,
    Split,
    OutDetail,
    changeMachine,
    udOperation,
    MaterialTask,
    OutTask,
    deliveryTime,
    changeDelivery,
    scheduleReport,
    sopDialog,
    materialState,
    processScheduleReport,
  },
  cruds() {
    return CRUD({
      title: "档案",
      url: "/mes/work-plan/planSch",
      sort: ["id,desc"],
      crudMethod: {
        del: delPRINT,
      },
      query: {
        hasPlan: "1",
        orderBy: 0,
        preProduceState: "",
        flag: 1,
        size: 50,
      },
      params: {
        workGroup: "PRINT",
        flag: 1,
      },
    });
  },
  mixins: [presenter()],
  filters: {
    colorFilter(val) {
      return val.join("/");
    },
    unionProcessNamesFilter(val) {
      return val.join(",");
    },
  },
  data() {
    return {
      tableColumn: [],
      /* 移动拦截 */
      moveFlag: true,
      // 多选拖拽移动值
      msVal: [],
      msOptions: [
        {
          label: "上移",
          value: "0",
          children: [
            {
              label: "5行",
              value: "a1",
            },
            {
              label: "10行",
              value: "a2",
            },
            {
              label: "15行",
              value: "a3",
            },
            {
              label: "20行",
              value: "a4",
            },
            {
              label: "最大值",
              value: "a5",
            },
          ],
        },
        {
          label: "下移",
          value: "1",
          children: [
            {
              label: "5行",
              value: "b1",
            },
            {
              label: "10行",
              value: "b2",
            },
            {
              label: "15行",
              value: "b3",
            },
            {
              label: "20行",
              value: "b4",
            },
            {
              label: "最大值",
              value: "b5",
            },
          ],
        },
      ],
      permission: {
        add: ["admin", "archive:add"],
        edit: ["ddddd", "archive:ddddd"],
        del: ["admin", "archive:del"],
      },
      // 表格勾选
      tableSelected: [],
      // 拆分--------------------------------
      showSplit: false,
      splitData: [],
      // 外协--------------------------------
      showOutDetail: false,
      outData: {},
      //   排序选项--------------
      sort: 0,
      sortOptions: [
        {
          label: "默认排序",
          value: 0,
        },
        {
          label: "交货时间",
          value: 1,
        },
        {
          label: "延误排序",
          value: 2,
        },
        {
          label: "悖论排序",
          value: 3,
        },
        {
          label: "纸张克重排序",
          value: 4,
        },
        {
          label: "印色排序",
          value: 5,
        },
        {
          label: "工单号排序",
          value: 6,
        },
        {
          label: "纸张尺寸排序",
          value: 7,
        },
        {
          label: "刀模编号排序",
          value: 8,
        },
      ],
      // 机台调度-排入二合一  --------------------
      showMagneton: false,
      magnetonTitle: "机台调度",
      magnetonData: [],
      // 表格高度
      tableHeight: 100,
      // 加急挂起
      emergent: {
        title: "",
        show: false,
        value: "",
        placeholder: "请输入加急原因",
        type: "",
        row: {},
        isOne: false,
      },
      // 物料需求计划
      isShowMt: false,
      isShowOt: false,
      // 交期看板------------
      showDeliveryTime: true,
      allTotal: 0,
      // 变更交期
      showChangeDelivery: false,
      changeDeliveryData: {},
      // 甘特图时间
      dateVal: [new Date(), new Date()],
      loading: false,
      lazyLoadQuery: {
        current: 2,
        size: 50,
        total: "",
        allow: true,
      },
      // 左侧工艺/机器
      processDisabled: false,
      defaultProps: { children: "children", label: "name", isLeaf: "leaf" },
      processData: [],
      currentMachine: "",
      printLoading: false,
      // 导出转圈
      downLoading: false,
      // 左侧树数据
      treeData: [],
      saveSortLoading: false,
      // 提交转圈圈
      planSubmitLoading: false,
      mesTestLoading: false, // MES 数据测试按钮 loading
      mesPushPreviewLoading: false, // MES 推送预览按钮 loading
      pushMesLoading: false, // MES 真实数据推送按钮 loading
      // 驳回转圈圈
      backTaskLoading: false,
      preNode: {}, // 左侧工艺树点击之前的node
      mergeLoading: false, // 合并转圈
      duceState: [
        { label: "未完成", value: "NO" },
        { label: "部分完成", value: "HALF" },
        { label: "全部完成", value: "FINISH" },
      ],
      /* shift按下flag */
      shiftFlag: false,
      originIndex: null, // shift全选起点
      endIndex: null,
      // 操作按钮 loding
      diaLoading: false,
      routing: false,
      routingWorkId: "",
      workCode: "",
      routingOptions: [
        { label: "部件", value: 0 },
        { label: "成型", value: 1 },
      ],
      imgTypeList: [
        { label: "图片", value: "IMAGE" },
        { label: "刀模文件", value: "DIE" },
        { label: "PDF文件", value: "PDF" },
        { label: "其他", value: "OTHER" },
      ],
      routingAcitve: null,
      imgType: "IMAGE",
      // 部件相关工艺
      relevantPartsRouting: {},
      // 不相关工艺路线
      irrelevantPartsRouting: {},
      // 全部工艺路线
      PartsRoutingAll: [],
      // 工单工艺路线
      workOrderRouting: {},
      // 当前查看的sop的工单数据
      activeWrod: {},
      showMaterialState: false,
      originallyMachNameOption: [],
      // 设备信息
      machineInfo: {},
      processTypeIdOption: [],
      layOut: {
        layoutDetailsDtos: [],
      },
      //提交
      submitForm: {
        submitTime: "",
        submitShow: false,
      },
      submitFormRules: {
        submitTime: [
          { required: true, message: "请选择排程时间", trigger: "change" },
        ],
      },
      //加载所有
      allPlan: localStorage.getItem("allPlan") == "true" ? true : false,
      // 各类图片列表
      imgList: [],
      imgOtherList: [],
      dieList: [],
      dieOtherList: [],
      pdfList: [],
      otherList: [],
      otOtherList: [],
      showImgList: [],
      // 导入
      importLoading: false,
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
    deliveryData: {
      get() {
        if (this.crud.data && this.crud.data.length > 0) {
          return this.crud.data;
        } else {
          return [];
        }
      },
    },
  },
  watch: {
    // 未排入分页 已排入不分页
    "crud.query.hasPlan"(val) {
      if (val === "1" || val === "2") {
        if (!this.currentMachine) {
          this.$message.warning("请先选择设备");
          this.crud.data = [];
          return;
        }
      }
      if (val === "1") {
        this.tableColumn.forEach((item) => {
          if (item.field === "paradox") {
            item.display = true;
          }
          if (item.field === "delay") {
            item.display = true;
          }
          if (item.field === "machName") {
            item.display = true;
          }
          if (item.field === "locked") {
            item.display = true;
          }
        });
        this.crud.query.machId = this.currentMachine;
        this.crud.toQuery();
        this.showDeliveryTime = true;
      } else {
        this.tableColumn.forEach((item) => {
          if (item.field === "paradox") {
            item.display = false;
          }
          if (item.field === "delay") {
            item.display = false;
          }
          if (item.field === "machName") {
            item.display = false;
          }
          if (item.field === "locked") {
            item.display = false;
          }
        });
        this.lazyLoadQuery.current = 2;
        this.lazyLoadQuery.allow = true;
        this.crud.query.machId = "";
        this.showDeliveryTime = false;
        this.crud.page.size = 10;
        this.crud.page.current = 1;
        this.crud.query.current = 1;
        this.crud.query.size = 10;
        if (val === "2") {
          this.showDeliveryTime = true;
          this.crud.query.machId = this.currentMachine;
        }
        this.crud.toQuery();
      }
    },
    "crud.query.orderBy"(val) {
      if (val === 0) {
        this.sort = 0;
      }
    },
    currentMachine(val) {
      if (val) {
        /* this.tableColumn.forEach(item => {
          if (item.field === 'paradox') {
            item.display = true
          }
          if (item.field === 'delay') {
            item.display = true
          }
          if (item.field === 'machName') {
            item.display = true
          }
          if (item.field === 'locked') {
            item.display = true
          }
        }) */
        this.showDeliveryTime = true;
        this.crud.toQuery();
      } else {
        this.showDeliveryTime = false;
      }
    },
    async msVal(val) {
      if (val.length === 0) return;

      if (this.tableSelected.length === 0) {
        return this.$message("请勾选要排序工单");
      }

      let moveNum = ""; // 移动的距离
      let max = false;

      if (val[1] === "a1" || val[1] === "b1") moveNum = 5;
      if (val[1] === "a2" || val[1] === "b2") moveNum = 10;
      if (val[1] === "a3" || val[1] === "b3") moveNum = 15;
      if (val[1] === "a4" || val[1] === "b4") moveNum = 20;
      if (val[1] === "a5" || val[1] === "b5") max = !max;

      const res = await planSchMove({
        max,
        number: max ? null : moveNum,
        plans: this.tableSelected.map((item) => item),
        up: val[1].includes("a"),
        workGroup: "PRINT",
        custom: false,
      });
      if (res.success) this.crud.toQuery();

      // const data = this.crud.data

      // if (val[0] === '0') { // 上移
      //   let index = ''
      //   this.tableSelected.forEach((item, idx) => {
      //     index = data.findIndex(it => item.id === it.id)
      //     // 如果我前面有 就把我前面的下标找出来
      //     let preIndex = -1
      //     if (idx > 0) {
      //       preIndex = data.findIndex(item => item.id === this.tableSelected[idx - 1].id)
      //     }
      //     // 如果要去的位置小于0 那么直接按勾选数组的下标来移动
      //     if (preIndex === -1 && index - moveNum <= 0) {
      //       const obj = data.splice(idx, 1, item)[0]
      //       data.splice(index, 1, obj)
      //     } else if (preIndex !== -1 && index - moveNum <= preIndex) { // 如果移动的距离不大于前面的 那就排在后面
      //       const obj = data.splice(preIndex + 1, 1, item)[0]
      //       data.splice(index, 1, obj)
      //     } else if (preIndex !== -1 && index - moveNum > preIndex) { // 如果移动的距离大于前面的 就按自己的下表减去要移动的距离
      //       const obj = data.splice(index - moveNum, 1, item)[0]
      //       data.splice(index, 1, obj)
      //     } else { // 我如果是第一个的话 且我的下表减去要移动的距离大于0 就移动减去后的距离
      //       const obj = data.splice(index - moveNum, 1, item)[0]
      //       data.splice(index, 1, obj)
      //     }
      //   })
      // } else {
      //   // 下移
      //   let index = ''
      //   for (let i = this.tableSelected.length - 1; i >= 0; i--) {
      //     index = data.findIndex(it => this.tableSelected[i].id === it.id)
      //     // 如果我前面有 就把我前面的下标找出来
      //     let preIndex = -1
      //     if (i < this.tableSelected.length - 1) {
      //       preIndex = data.findIndex(item => item.id === this.tableSelected[i + 1].id)
      //     }
      //     // 第一个如果要去的位置大于等于表格数据的长度 那么直接排最后
      //     if (preIndex === -1 && index + moveNum >= data.length - 1) {
      //       const obj = data.splice(data.length - 1, 1, this.tableSelected[i])[0]
      //       data.splice(index, 1, obj)
      //     } else if (preIndex !== -1 && index + moveNum >= preIndex) { // 如果移动的距离大于前面的 那就排在后面
      //       const obj = data.splice(preIndex - 1, 1, this.tableSelected[i])[0]
      //       data.splice(index, 1, obj)
      //     } else if (preIndex !== -1 && index + moveNum < preIndex) { // 如果移动的距离小于前面的 就按自己的下表加上要移动的距离
      //       const obj = data.splice(index + moveNum, 1, this.tableSelected[i])[0]
      //       data.splice(index, 1, obj)
      //     } else { // 我如果是第一个的话 且我的下表加上要移动的距离小于表格数据的长度 就移动加上后的距离
      //       const obj = data.splice(index + moveNum, 1, this.tableSelected[i])[0]
      //       data.splice(index, 1, obj)
      //     }
      //   }
      // }
      this.msVal = [];
    },
    routing(val) {
      if (!val) {
        this.routingAcitve = "";
        this.routingWorkId = "";
        this.workCode = "";
      }
    },
    "crud.query.processTypeId"(val) {
      getSource(val, "1204").then((res) => {
        if (res.success) {
          //改变要把筛选数据格式化掉  不然看不到筛选框但是条件孩还在
          this.layOut.layoutDetailsDtos.forEach((item) => {
            this.$set(this.crud.query, item.fieldName, null);
          });
          this.layOut = res.data.content;
          getSelectData(this.layOut.layoutDetailsDtos);
        }
      });
    },
  },
  created() {
    this.getTableColumn();
    this.duceStateOpl();
    this.getOriginallyMachNameOption();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
      column: true,
    };
  },
  mounted() {
    /* 监听shift按下松开 */
    window.addEventListener("keydown", (code) => {
      // 这个是获取键盘按住事件
      if (code.key === "Shift" && code.shiftKey) {
        this.shiftFlag = true;
      }
    });
    window.addEventListener("keyup", (code) => {
      if (code.key === "Shift" && code.shiftKey) {
        this.shiftFlag = false;
      }
    });
    this.rowDrop();
    window.addEventListener("resize", () => {
      this.handleTableHeight();
    });
    // 监听表格滚动条
    this.dom = this.$refs.table.bodyWrapper;
    this.dom.addEventListener("scroll", (e) => {
      const scrollBottom =
        e.target.scrollHeight - e.target.scrollTop - e.target.clientHeight;
      this.lazyLoad(scrollBottom);
    });
  },
  methods: {
    // 复制到剪贴板
    copyToClipboard(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        this.$message.success('已复制到剪贴板');
      } catch (err) {
        this.$message.error('复制失败，请手动复制');
      }
      document.body.removeChild(textarea);
    },
    handleCommand(val) {
      if (val === "Excel任务导入") {
        document.querySelector(".upload-resource .el-upload").click();
      }
      if (val === "Excel任务导出模板") {
        this.outExcelTemplate();
      }
    },
    async outExcelTemplate() {
      this.outExcelTemplateLoding = true;
      const file = await workPlanDownload();
      downloadFile(file, "导入模板", "xlsx");
      this.outExcelTemplateLoding = false;
    },
    async handleError() {
      this.$message.warning("导入失败");
      const file = await failExcel();
      downloadFile(file, "导入模板", "xlsx");
      this.importLoading = false;
    },
    async handleAvatarSuccess(res, file, fileList) {
      this.importLoading = true;
      if (res.code == "20000") {
        this.importLoading = false;
        this.$message.success("导入成功");
      } else {
        this.$message.error(res.data.content || "导入失败");
        const file = await failExcel();
        downloadFile(file, "导入模板", "xlsx");
        this.importLoading = false;
      }
    },
    saveColumn(data) {
      this.tableColumn = data;
      this.crud.refresh();
    },
    saveColumn(data) {
      this.tableColumn = data;
      this.crud.refresh();
    },
    // 打开提交排程时间界面
    submitTime() {
      let date = new Date();
      const year = date.getFullYear();
      const month = ("0" + (date.getMonth() + 1)).slice(-2);
      const day = ("0" + date.getDate()).slice(-2);
      const hours = ("0" + date.getHours()).slice(-2);
      const minutes = ("0" + date.getMinutes()).slice(-2);
      const seconds = ("0" + date.getSeconds()).slice(-2);
      this.submitForm.submitTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      this.submitForm.submitShow = true;
    },
    async getProcessTypeIdOption() {
      const params = {
        current: 0,
        size: 9999,
        sort: ["id,desc"],
        enabled: true,
        workGroupEnum: "PRINT",
      };
      const url = "/base/process-type/workGroup";
      const res = await initData(url, params);
      if (res.success) {
        this.processTypeIdOption = res.data.content;
      }
    },
    async getRouting(row) {
      this.routingAcitve = "";
      this.routingWorkId = row.workId;
      this.workCode = row.workCode;
      console.log(row);
      this.getcomponentRouting(row.partId);
      this.getworkOrderRouting(row.workId);
      this.imgList = [];
      this.dieList = [];
      this.pdfList = [];
      this.otherList = [];
      // 获取附件
      let res = await this.getFileUrl(row.workId);
      let list = res.data.content;
      if (list.length > 0) {
        list.forEach((item) => {
          if (item.type == "IMAGE") {
            this.imgList.push(item);
          } else if (item.type == "DIE") {
            this.dieList.push(item);
          } else if (item.type == "PDF") {
            this.pdfList.push(item);
          } else {
            this.otherList.push(item);
          }
        });
        // 判断是否有其他格式图片
        let deletList = [];
        // 图片列表里是否有其他格式的图片
        if (this.imgList.length > 0) {
          this.imgList.forEach((item, index) => {
            let arr = item.name.split(".");
            if (
              arr[1] != "png" &&
              arr[1] != "jpg" &&
              arr[1] != "jpeg" &&
              arr[1] != "webp" &&
              arr[1] != "gif" &&
              arr[1] != "ico"
            ) {
              this.imgOtherList.push(item);
              deletList.push(index);
            }
          });
          if (deletList.length > 0) {
            for (let i = 0; i < deletList.length; i++) {
              this.imgList.splice(deletList[i], 1, {});
            }
          }
          this.imgList = this.imgList.filter(
            (item) => Object.keys(item).length > 0
          );
        }
        deletList = [];
        // 刀模图片列表里是否有其他格式的图片
        if (this.dieList.length > 0) {
          this.dieList.forEach((item, index) => {
            let arr = item.name.split(".");
            if (
              arr[1] != "png" &&
              arr[1] != "jpg" &&
              arr[1] != "jpeg" &&
              arr[1] != "webp" &&
              arr[1] != "gif" &&
              arr[1] != "ico"
            ) {
              this.dieOtherList.push(item);
              deletList.push(index);
            }
          });
          if (deletList.length > 0) {
            for (let i = 0; i < deletList.length; i++) {
              this.dieList.splice(deletList[i], 1, {});
            }
          }
          this.dieList = this.dieList.filter(
            (item) => Object.keys(item).length > 0
          );
        }
        deletList = [];
        // 其他列表里是否有其他格式的图片
        if (this.otherList.length > 0) {
          this.otherList.forEach((item, index) => {
            let arr = item.name.split(".");
            if (
              arr[1] != "png" &&
              arr[1] != "jpg" &&
              arr[1] != "jpeg" &&
              arr[1] != "webp" &&
              arr[1] != "gif" &&
              arr[1] != "ico"
            ) {
              this.otOtherList.push(item);
              deletList.push(index);
            }
          });
          if (deletList.length > 0) {
            for (let i = 0; i < deletList.length; i++) {
              this.otherList.splice(deletList[i], 1, {});
            }
          }
          this.otherList = this.otherList.filter(
            (item) => Object.keys(item).length > 0
          );
        }
      }
    },
    openPDF(path) {
      window.open(path);
    },
    // 打开文件下载列表
    openDownload() {
      if (this.imgType == "IMAGE") {
        this.tableList = [...this.imgList, ...this.imgOtherList];
      } else if (this.imgType == "DIE") {
        this.tableList = [...this.dieList, ...this.dieOtherList];
      } else if (this.imgType == "OTHER") {
        this.tableList = [...this.otherList, ...this.otOtherList];
      }
      this.$layer.iframe({
        content: {
          content: downloadFiles,
          parent: this,
          data: {
            tableList: this.tableList,
          },
        },
        area: defaultWindowSize(),
        title: "图片下载",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true,
        resize: true,
        backgroundColor: "#eee",
      });
    },
    // 打开大窗口
    showImg() {
      if (this.imgType == "IMAGE") {
        this.showImgList = this.imgList;
      } else if (this.imgType == "DIE") {
        this.showImgList = this.dieList;
      } else if (this.imgType == "OTHER") {
        this.showImgList = this.otherList;
      }
      this.$layer.iframe({
        content: {
          content: imgPreview,
          parent: this,
          data: {
            showImgList: this.showImgList,
          },
        },
        area: defaultWindowSize(),
        title: "图片预览",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true,
        resize: true,
        backgroundColor: "#eee",
      });
    },
    // 获取文件
    async getFileUrl(workId) {
      return workOption.fileList(workId);
    },
    routingAcitveChange(val) {
      this.PartsRoutingAll.some((item) => {
        if (item.partName === val) {
          this.irrelevantPartsRouting = item;
          console.log(item);
          return true;
        }
      });
    },
    // 获取部件工艺
    async getcomponentRouting(id) {
      const res = await getComponentRouting(id);
      if (res.success) {
        this.relevantPartsRouting = res.data.content;
        this.routing = true;
      }
    },
    // 获取成型工艺
    async getworkOrderRouting(id) {
      this.routingOptions = [
        {
          label: "成型",
          value: [],
          allProcess: 0,
          confirmProcess: 0,
          color: "0",
        },
      ];
      const res = await getWorkOrderRouting(id);
      if (res.success) {
        this.workOrderRouting = res.data.content;
        this.PartsRoutingAll = res.data.content.partProcessFlowList;
        res.data.content.partProcessFlowList.forEach((item) => {
          this.routingOptions.push({
            label: item.partName,
            value: item.processFlows,
            allProcess: item.processFlows.length,
          });
        });
        this.routingOptions.forEach((item) => {
          if (item.label == "成型") {
            item.value = res.data.content.processFlows;
            item.allProcess = res.data.content.processFlows.length;
          }
        });
        for (let i = 0; i < this.routingOptions.length; i++) {
          if (this.routingOptions[i].value.length > 0) {
            let confirmList = [];
            let halfList = [];
            confirmList = this.routingOptions[i].value.filter((item) => {
              return item.produceState == "FINISH";
            });
            halfList = this.routingOptions[i].value.filter((item) => {
              return item.produceState == "HALF";
            });
            if (confirmList.length == this.routingOptions[i].value.length) {
              this.routingOptions[i].color = "2";
            } else if (
              (confirmList.length < this.routingOptions[i].value.length &&
                confirmList.length != 0) ||
              halfList.length != 0
            ) {
              this.routingOptions[i].color = "1";
            } else {
              this.routingOptions[i].color = "0";
            }
            this.routingOptions[i].confirmProcess = confirmList.length;
          }
        }
        this.routing = true;
      }
    },
    // 打印
    printList() {
      this.printLoading = true;
      const obj = {
        size: 100000,
        workGroup: "PRINT",
        current: 1,
        hasPlan: this.crud.query.hasPlan,
        modelId: this.crud.query.modelId,
        processId: this.crud.query.processId,
        machId: this.currentMachine,
        blurry: this.crud.query.blurry,
        delay: this.crud.query.delay,
        paradox: this.crud.query.paradox,
        orderBy: this.sort,
        sort: ["id,desc"],
        preProduceState: this.crud.query.preProduceState || null,
        gmtCreate: this.crud.query.gmtCreate || null,
      };
      printlazyLoad(obj)
        .then((res) => {
          if (res.success) {
            const thislist = res.data.content;
            let sum = 0;
            let surplussum = 0;
            thislist.forEach((it) => {
              sum = it.number + sum;
              it.frontC = it.frontC.join("/");
              it.frontSc = it.frontSc.join("/");
              it.backC = it.backC.join("/");
              it.backSc = it.backSc.join("/");
              it.unionProcessNames = it.unionProcessNames.join("/");
              it.workProcess = "";
              if (it.surplus) {
                surplussum = it.surplus + surplussum;
              }
            });
            const listpush = [
              thislist,
              [
                {
                  tasekNumber: res.data.totalElements,
                  page: sum,
                  surplussum: surplussum,
                },
              ],
            ];
            let templateId = "";
            if (this.crud.params.workGroup === "FORMING") {
              templateId = "b6edefee45854bb6b689032d57b8b918";
            } else if (this.crud.params.workGroup === "POSTPRINT") {
              templateId = "7d5f9d1fa10b44739e20807947e6364d";
            } else if (this.crud.params.workGroup === "PRINT") {
              templateId = "ed5318f8b4f449d09c5b6456f6ba498e";
            } else {
              return;
            }
            thislist.forEach((item) => {
              let upperProcessStatus = null;

              if (item.color === "GRAY") {
                upperProcessStatus = "未开始";
              } else if (item.color === "ORANGE") {
                upperProcessStatus = "部分完成";
              } else if (item.color === "GREEN") {
                upperProcessStatus = "全部完成";
              }

              item.frontC = item.frontC;
              item.frontSc = item.frontSc;
              item.backC = item.backC;
              item.backSc = item.backSc;
              item.upperProcessStatus = upperProcessStatus;
            });
            this.printLoading = false;
            console.log(listpush, "listpush");
            print(templateId, listpush, "much");
          } else {
            this.printLoading = false;
            this.$message.success("打印失败");
          }
        })
        .catch((err) => {
          this.printLoading = false;
          console.log(err, "err");
        });
    },
    // 查看工序排产甘特
    async gantWork(row) {
      const res = await queryWorkGante(row.workId);
      if (res.success) {
        if (res.data.content.length === 0) {
          this.$message.info("当前工序无排产！");
          return;
        }
        this.$layer.iframe({
          content: {
            content: loadChart, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: {
              postData: {
                data: res.data.content,
                ganteFlag: true,
                dateVal: [res.data.content[0].min, res.data.content[0].max],
                machId: this.crud.query.machId || null,
              },
            }, // props
          },
          shadeClose: false, // 点击遮罩是否关闭
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true,
          shade: true,
          area: ["1200px", "780px"],
          title: "工序排产",
        });
      }
    },

    // 查看负载
    async showPanel() {
      const url = "/mes/work-plan/machinePlan";
      const list = this.dateVal.map((ele) => {
        return formatDate(ele);
      });
      list[0] = list[0] + " " + "00:00:00";
      list[1] = list[1] + " " + "23:59:59";
      this.dateVal = list;
      const params = {
        machPlanDate: this.dateVal,
        lineId: undefined,
        workGroup: undefined,
        current: 1,
        size: 100000,
        machId: this.crud.query.machId || null,
      };
      this.loading = true;
      const res = await initData(url, params);
      if (res.success) {
        this.loading = false;
        this.$layer.iframe({
          content: {
            content: loadChart, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: {
              postData: { data: res.data.content },
              machId: this.crud.query.machId || null,
            }, // props
          },
          shadeClose: false, // 点击遮罩是否关闭
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true,
          shade: true,
          area: ["1200px", "780px"],
          title: "设备负载",
        });
      } else {
        this.loading = false;
      }
    },

    // 每次刷新后都计算一下表格的高度
    [CRUD.HOOK.afterRefresh]() {
      this.routing = false;
      this.handleTableHeight(1);
      this.lazyLoadQuery.current = 2;
      if (this.lazyLoadQuery.current > this.crud.page.totalPages) {
        this.lazyLoadQuery.allow = false;
      } else {
        this.lazyLoadQuery.allow = true;
      }
      if (!this.crud.query.preProduceState) {
        this.allTotal = this.crud.page.total;
      } else {
        this.allTotal = this.crud.data.length;
      }
      if (this.allPlan) {
        this.crud.page.size = this.crud.page.total;
      }
      this.crud.data.forEach((item, index) => {
        // 遍历索引,赋值给data数据
        this.$set(item, "index", index);
      });
    },
    [CRUD.HOOK.beforeRefresh]() {
      this.crud.params.workGroup = "PRINT";
      if (this.allPlan) {
        this.crud.page.size = 9999;
        this.crud.query.size = this.crud.page.size;
        this.crud.query.current = 1;
      } else {
        if (this.crud.query.hasPlan == "0") {
          this.crud.query.size = this.crud.page.size;
        } else {
          this.crud.query.size = this.crud.page.size = this.lazyLoadQuery.size;
        }
        this.crud.query.current = this.crud.page.current;
      }
      // this.crud.query.size = this.crud.page.size = this.lazyLoadQuery.size;
      // this.crud.query.current = this.crud.page.current;
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await planSchTablePrint();
      if (res.success) this.tableColumn = res.data.content;
    },
    /* shift按下多选 */
    pinSelect(item, index) {
      if (this.shiftFlag) {
        if (item.length === 2) {
          item[0].index < item[1].index
            ? ((this.originIndex = item[0].index),
              (this.endIndex = item[1].index))
            : ((this.originIndex = item[1].index),
              (this.endIndex = item[0].index));
          this.endIndex - this.originIndex === 1
            ? (this.shiftFlag = false)
            : null;
          for (let i = this.originIndex; i < this.endIndex; i++) {
            this.$refs.table.toggleRowSelection(this.crud.data[i], true);
          }
        } else {
          this.shiftFlag = false;
        }
      }
    },
    // 表格勾选
    tableSelectedChange(val) {
      // 因为新点击的是push进去的 所以新点击的反而排在了数组的最后 为了方便移动 所以排个序
      if (val.length > 0) {
        val.forEach((item) => {
          item.index = this.crud.data.findIndex((it) => it.id === item.id);
        });
        val.sort((a, b) => a.index - b.index);
      }
      /* shift多选会影响这里选中 */
      /* shift多选 从开始到结束循环选择之后会出现一次bug,此时val只有开始和结束的两条数据,判断如果是shift状态就拦截取消选中,避免两条数据顶掉循环选中的全部数据*/
      if (this.shiftFlag) {
        if (val.length > this.tableSelected.length) {
          this.tableSelected = val;
        }
      } else {
        this.tableSelected = val;
      }
    },
    // 处理拆分
    async handleSplit(flag, data) {
      if (flag) {
        this.splitData = this.tableSelected;
        this.showSplit = true;
      } else {
        const res = await planSplit(data);
        if (res.success) {
          this.crud.refresh();
          this.showSplit = false;
          this.$message({
            type: "success",
            message: "拆分成功",
            duration: 1500,
          });
          this.saveMach();
        }
      }
    },
    // 处理外协
    async handlOut() {
      const res = await planOut({
        group: "PRINT",
        planIds: this.tableSelected.map((item) => item.id),
      });
      if (res.success) {
        this.outData = res.data.content;
        this.showOutDetail = true;
      }
    },
    /* 需求原因下拉框点击之后不能关闭  所以点击opction时候打开下拉框 */
    optionClick() {
      this.$refs.storSelect.visible = true;
    },
    // 下拉框排序查看
    sortChange(flag) {
      this.crud.query.orderBy = this.sort;
      if (flag) {
        this.$refs.storSelect.visible = false;
        this.crud.toQuery();
      }
    },
    // 下拉框排序保存
    async selectSave() {
      this.$refs.storSelect.visible = false;
      this.crud.query.orderBy = this.sort;
      this.crud.query.workGroup = "PRINT";
      const message = this.$message({
        message: "保存中",
        duration: 0,
      });
      const res = await BySaveSort(this.crud.query);
      if (res.success) {
        message.close();
        this.$message({
          showClose: true,
          message: "保存成功！",
          type: "success",
        });
        this.sort = 0;
        this.crud.query.orderBy = this.sort;
        this.crud.toQuery();
      } else {
        message.close();
      }
    },
    // 保存排序
    async saveSort() {
      this.crud.data.forEach((item, idx) => (item.sort = idx));
      this.saveSortLoading = true;
      const res = await saveSort(this.crud.data, "PRINT");
      if (res.success) {
        this.$message({
          message: "保存排序成功",
          type: "success",
          duration: 1500,
        });
      } else {
        this.$message({
          message: "保存排序失败",
          type: "error",
          duration: 1500,
        });
      }
      this.sort = 0;
      this.crud.query.orderBy = this.sort;
      this.crud.refresh();
      this.saveSortLoading = false;
    },
    // 判断是否开启
    async OnSetBySetEnum() {
      const res = await SetBySetEnum();
      if (res.success) {
        if (res.data.content.state === 1) {
          this.ZhishenbaoSubmit();
        } else {
          return;
        }
      }
    },
    // 对接智生宝 提交
    async ZhishenbaoSubmit() {
      let FormData = [];
      this.tableSelected.forEach((item) => {
        FormData.push({
          archivesCode: item.archiveCode,
          archivesName: item.archiveName,
          articleNumber: item.cusBatchNo,
          assemblyStrategy: item.pasteupTypeDesc,
          backPrintColor: JSON.stringify(item.backC),
          backSpotColor: JSON.stringify(item.backSc),
          customerName: item.customerName,
          deliveryDate: item.deliveryTime,
          frontPrintColor: JSON.stringify(item.frontC),
          frontSpotColor: JSON.stringify(item.frontSc),
          ipmId: item.id,
          lastProdProcessState: item.prevProduceStateDesc,
          machinePassNum: item.loss1,
          onlionProcess: JSON.stringify(item.unionProcessNames),
          orderCode: item.orderCode,
          orderNum: item.orderNumber,
          paperCoreSize: item.paperCoreSpec,
          paperCoreType: item.paperCoreType,
          partName: item.partName,
          planEditions: item.formPlanNumber,
          planEnd: item.end,
          planLoss: item.planLossNumber,
          planLoss: item.planLossNumber,
          planStart: item.start,
          plateMakingMethod: item.plateDesc,
          plateWidth: item.plateWidth,
          printStandards: item.printRule,
          printStandards: item.printRule,
          prodSize: item.prodSpec,
          prodTime: item.beginModified,
          qcLevel: item.qcLevelType,
          rawMaterialSize: item.paperSize,
          readyTime: item.readyModified,
          salesman: item.businessMan,
          smallMaterialOpenNum: item.openNumber,
          smallMaterialSize: item.materialSpec,
          taskNum: item.number,
          totalMaterialCount: item.materialNumber,
          totalSmallMaterial: item.printNumber,
          usePlate: item.useBan,
          workCode: item.workCode,
          workState: item.workType,
          machineCode: this.machineInfo.code,
          machineName: this.machineInfo.name,
          machineTypeDesc: this.machineInfo.groupTypeDesc,
          machineProcessName: item.processDesc,
          taskState: 0,
          materialName: item.paperType,
          prodName: item.prodName,
        });
      });

      const res = await ZhishenbaoDocking(FormData);
      if (res.success) {
        this.$alert(`${res.data.content}`, "智生宝对接提示", {
          dangerouslyUseHTMLString: true,
        });
      } else {
        this.$alert(`${res.message}`, "智生宝对接提示", {
          dangerouslyUseHTMLString: true,
        });
      }
    },

    // 提交
    async planSubmit() {
      if (this.planSubmitLoading) return;
      this.planSubmitLoading = true;
      this.$refs.submitForm.validate(async (valid) => {
        if (valid) {
          const ArrID = this.tableSelected.map((item) => {
            return item.id;
          });
          try {
            const res = await Submit(ArrID, "PRINT", this.submitForm.submitTime);
            if (res.success) {
              this.OnSetBySetEnum();
              this.$message({
                message: "提交成功",
                type: "success",
                duration: 1500,
              });
              this.saveMach();
              this.crud.refresh();
              this.submitForm.submitShow = false;
              this.submitForm.submitTime = "";
            }
          } finally {
            this.planSubmitLoading = false;
          }
        } else {
          this.planSubmitLoading = false;
        }
      });
    },
    // MES 数据测试 - 弹窗展示将要推送到 MES 的任务数据
    async showMesTestData() {
      if (this.tableSelected.length === 0) {
        return this.$message({ message: "请先选择任务", type: "warning" });
      }
      const ArrID = this.tableSelected.map((item) => item.id);
      this.mesTestLoading = true;
      try {
        const mesRes = await getMesTasksByPlanIds(ArrID, 'PRINT');
        if (mesRes.success) {
          const mesData = mesRes.data;
          const taskArray = mesData.content || mesData;
          const dataArray = Array.isArray(taskArray) ? taskArray : [taskArray];
          const dataCount = dataArray.length;
          console.log('=== MES 任务推送数据 ===');
          console.log('选中的计划ID:', ArrID);
          console.log('返回数据结构:', mesData);
          console.log('任务数组:', taskArray);
          console.log('数据条数:', dataCount);
          console.log('完整 JSON:', JSON.stringify(taskArray, null, 2));
          const jsonString = JSON.stringify(taskArray, null, 2);
          this.$msgbox({
            title: `MES 任务推送数据预览 (${dataCount} 条)`,
            message: `<pre style="max-height: 500px; overflow: auto; text-align: left; font-size: 12px;">${jsonString}</pre>`,
            dangerouslyUseHTMLString: true,
            customClass: 'mes-data-dialog',
            showCancelButton: true,
            confirmButtonText: '确定',
            cancelButtonText: '复制到剪贴板',
            distinguishCancelAndClose: true
          }).then(() => {}).catch((action) => {
            if (action === 'cancel') {
              this.copyToClipboard(jsonString);
            }
          });
          this.$message.success(`获取到 ${dataCount} 条 MES 任务数据`);
        } else {
          this.$message.error('获取 MES 数据失败: ' + mesRes.message);
        }
      } catch (error) {
        console.error('MES 数据获取错误:', error);
        const errorMsg = error.response && error.response.data && error.response.data.message
          ? error.response.data.message
          : error.message;
        this.$message.error('MES 数据获取失败: ' + errorMsg);
      } finally {
        this.mesTestLoading = false;
      }
    },
    // 触发 MES 报工数据拉取
    async handleMesDataSync() {
      this.mesPushPreviewLoading = true;
      try {
        const res = await testFetchMesData();
        if (res.success || res.code === 200) {
          this.$message.success('触发报工数据拉取成功');
        } else {
          this.$message.error('触发报工数据拉取失败：' + res.message);
        }
      } catch (error) {
        console.error(error);
        this.$message.error('报工拉取发生异常：' + (error.message || ''));
      } finally {
        this.mesPushPreviewLoading = false;
      }
    },
    // 向真实 MES 接口推送任务数据
    async pushMesData() {
      if (this.tableSelected.length === 0) {
        return this.$message({ message: "请先选择任务", type: "warning" });
      }
      const ArrID = this.tableSelected.map((item) => item.id);
      
      try {
        await this.$confirm(`确定要将选中的 ${this.tableSelected.length} 条任务推送到 MES 系统吗？`, "推送确认", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        
        this.pushMesLoading = true;
        const res = await pushMesTasks(ArrID, 'PRINT');
        if (res.success) {
          const msg = res.message && res.message !== '执行成功' ? res.message : '成功';
          this.$message.success("推送指令已发送: " + msg);
        } else {
          this.$message.error("推送失败: " + res.message);
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('推送操作错误:', error);
          this.$message.error('推送异常: ' + (error.message || '未知错误'));
        }
      } finally {
        this.pushMesLoading = false;
      }
    },
    // 处理机台调度& 排入
    async handleMagneton(type, flag, data) {
      if (flag) {
        this.magnetonTitle = type;
        this.magnetonData = this.tableSelected;
        this.showMagneton = true;
      } else {
        if (data) {
          if (data.machine) {
            data.workSheet.forEach((item) => {
              item.newMachId = data.machine;
            });
          }
          if (type === "机台调度") {
            const eleMessage = this.$message({
              message: "正在调度中",
              duration: 0,
            });
            const res = await processChangeMachine(data.workSheet, "PRINT");
            if (res.success) {
              eleMessage.close();
              this.$message({
                message: "调度成功",
                type: "success",
              });
              this.saveMach();
              this.crud.refresh();
            } else {
              eleMessage.close();
            }
          }
          if (type === "排入") {
            const res = await processInto(data.workSheet, "PRINT");
            if (res.success) {
              this.crud.refresh();
            }
          }
        }
        this.showMagneton = false;
      }
    },
    // 处理加急 挂起 终止
    async handleEmergent(row, type, isOne = false) {
      if (row) {
        if (type === "URGENT") {
          if (row.planEmergState === "URGENT") {
            const res = await cancelOption({
              workId: row.workId,
              planId: row.id,
              isOne: isOne,
              workGroup: "PRINT",
            });
            if (res.success) {
              this.$message({
                message: "取消成功",
                type: "success",
                duration: 1500,
              });
              this.emergent.show = false;
              this.crud.refresh();
            }
          } else {
            this.emergent.title = "加急";
            this.emergent.placeholder = "请输入加急原因";
            this.emergent.show = true;
            this.emergent.type = "URGENT";
            this.emergent.row = row;
            this.emergent.workGroup = "PRINT";
          }
        }
        if (type === "STOP") {
          if (row.planEmergState === "STOP") {
            const res = await cancelOption({
              ...row,
              planId: row.id,
              isOne: isOne,
              workGroup: "PRINT",
            });
            if (res.success) {
              this.$message({
                message: "取消成功",
                type: "success",
                duration: 1500,
              });
              this.emergent.show = false;
              this.crud.refresh();
            }
          } else {
            this.emergent.title = "挂起";
            this.emergent.placeholder = "请输入挂起原因";
            this.emergent.show = true;
            this.emergent.type = "STOP";
            this.emergent.row = row;
            this.emergent.isOne = isOne;
          }
        }
        if (type === "DEL") {
          this.emergent.title = "终止";
          this.emergent.placeholder = "请输入终止原因";
          this.emergent.show = true;
          this.emergent.type = "DEL";
          this.emergent.row = row;
        }
      } else {
        let res = "";
        if (!this.emergent.value) {
          return this.$message({
            message: "请输入原因",
            type: "error",
          });
        }
        this.diaLoading = true;
        if (this.emergent.type === "DEL") {
          res = await delPRINT(this.emergent.row.id, this.emergent.value);
        } else {
          res = await option({
            emergEnum: this.emergent.type,
            reason: this.emergent.value,
            workId: this.emergent.row.workId,
            planId: this.emergent.row.id,
            isOne: this.emergent.isOne,
            workGroup: "PRINT",
          });
        }

        if (res.success) {
          this.$message({
            message: "操作成功",
            type: "success",
            duration: 1500,
          });
          if (this.emergent.type === "DEL") {
            this.saveMach();
          }
          this.diaLoading = false;
          this.crud.refresh();
          this.emergent.show = false;
        } else {
          this.diaLoading = false;
        }
      }
    },
    // 任务锁定
    async taskLock() {
      const res = await planSchLock(this.tableSelected, "PRINT");
      if (res.success) {
        this.$message({
          message: "操作成功",
          type: "success",
          duration: 1500,
        });
        this.crud.refresh();
      }
    },
    //  取消锁定
    async unTaskLock() {
      const res = await planSchUnLock(this.tableSelected, "PRINT");
      if (res.success) {
        this.$message({
          message: "操作成功",
          type: "success",
          duration: 1500,
        });
        this.crud.refresh();
      }
    },
    // 表格拖拽排序
    rowDrop() {
      const tbody = this.$refs.table.$el.querySelectorAll(
        ".el-table__body-wrapper > table > tbody"
      )[0];
      const _this = this;
      Sortable.create(tbody, {
        onEnd({ newIndex, oldIndex }) {
          const currRow = _this.crud.data.splice(oldIndex, 1)[0];
          _this.crud.data.splice(newIndex, 0, currRow);
        },
      });
    },
    // 变更交期
    handleDelivery() {
      if (this.tableSelected.length === 0) {
        return this.$message({
          message: "请选择任务",
          type: "warning",
          duration: 1500,
        });
      } else if (this.tableSelected.length > 1) {
        return this.$message({
          message: "变更交期的任务只能选择一条",
          type: "warning",
          duration: 1500,
        });
      } else {
        this.showChangeDelivery = true;
        this.changeDeliveryData = this.tableSelected[0];
      }
    },
    // 驳回
    backTask() {
      if (this.tableSelected.length < 1) {
        return this.$message({
          message: "请选择任务",
          type: "warning",
        });
      }
      if (!this.currentMachine) {
        return this.$message({
          message: "请选择设备",
          type: "warning",
        });
      }
      this.$prompt("请输入驳回原因", "驳回单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入驳回原因",
      })
        // this.$confirm("确认驳回?", "提示", {
        //   confirmButtonText: "确定",
        //   cancelButtonText: "取消",
        //   type: "warning",
        // })
        .then(async ({ value }) => {
          this.backTaskLoading = true;
          const Arr = this.tableSelected.map((item) => {
            return item.id;
          });
          const res = await rejectPlan(
            this.currentMachine,
            Arr,
            "PRINT",
            value
          );
          if (res.success) {
            this.$message({
              message: "驳回成功",
              type: "success",
            });
            this.saveMach();
            this.crud.refresh();
            this.backTaskLoading = false;
          } else {
            this.backTaskLoading = false;
          }
        })
        .catch(() => {});
    },
    // 表格数据懒加载
    async lazyLoad(scrollBottom) {
      if (this.crud.data.length === 0 || this.allPlan) {
        return;
      }
      if (
        this.lazyLoadQuery.allow &&
        scrollBottom < 50 &&
        scrollBottom !== 0 &&
        (this.crud.query.hasPlan === "1" || this.crud.query.hasPlan === "2") &&
        !this.crud.loading
      ) {
        this.crud.loading = true;
        const obj = {
          size: this.lazyLoadQuery.size,
          workGroup: "PRINT",
          current: this.lazyLoadQuery.current,
          hasPlan: this.crud.query.hasPlan,
          modelId: this.crud.query.modelId,
          processId: this.crud.query.processId,
          machId: this.currentMachine,
          blurry: this.crud.query.blurry,
          delay: this.crud.query.delay,
          paradox: this.crud.query.paradox,
          orderBy: this.sort,
          sort: ["id,desc"],
          gmtCreate: this.crud.query.gmtCreate || null,
          preProduceState: this.crud.query.preProduceState || null,
        };
        if (!obj.machId) {
          delete obj.machId;
        }
        const res = await lazyLoad(obj);
        if (res.success) {
          this.lazyLoadQuery.total = res.totalElements;
          this.lazyLoadQuery.current++;
          this.crud.data = [...this.crud.data, ...res.data.content];
          if (this.lazyLoadQuery.current > res.data.totalPages) {
            this.lazyLoadQuery.allow = false;
          }
          this.crud.loading = false;
        } else {
          this.crud.loading = false;
        }
      }
    },
    // 获取印前工艺
    async queryProcessTypeByGroup(node, resolve) {
      function fn(data, node, resolve) {
        if (data.id === node.data.id) {
          data.children.forEach((item) => {
            if (item.leaf) item.leaf = false;
          });
          resolve(data.children);
        } else {
          data.children.forEach((item) => fn(item, node, resolve));
        }
      }
      if (node.level === 0) {
        // 初始workGroup
        const res = await queryProcessTypeByGroup("PRINT");
        if (res.success) {
          res.data.content.forEach((item) => {
            if (item.leaf) item.leaf = false;
          });
          this.treeData = res.data.content;
          resolve(res.data.content);
        }
      } else if (node.level !== 0 && node.data.hasChildren) {
        // 子工艺
        this.treeData.forEach((item) => fn(item, node, resolve));
      } else {
        // 请求设备 设备是最后一级
        const res = await queryByProcessTypeId(node.data.id);
        if (res.success) {
          res.data.content.forEach((item) => {
            item.hasChildren = false;
            item.leaf = true;
          });
          resolve(res.data.content);
        } else resolve([]);
      }
    },
    // 左侧工艺数点击
    async processClick(data, node) {
      this.machineInfo = data;
      if (data.hasOwnProperty("printOpen")) {
        // 请求任务
        if (this.preNode.hasOwnProperty("isCurrent")) {
          this.preNode.isCurrent = false;
        }
        this.preNode = node;
        if (this.crud.query.hasPlan === "0") {
          this.$message({
            message: "未排入不允许选择设备",
            type: "warning",
          });
        } else {
          // 如果选择的是设备 就根据设备请求工序
          this.lazyLoadQuery.allow = true;
          this.crud.page.size = 50;
          this.crud.page.current = 1;
          this.crud.query.current = 1;
          this.crud.query.size = 50;
          this.crud.query.machId = data.id;
          this.currentMachine = data.id;
        }
      } else {
        node.isCurrent = false;
        this.preNode.isCurrent = true;
      }
    },
    // 导出
    async handleDownload() {
      Object.assign(this.crud.query, {
        size: this.crud.data.length,
        sort: ["id,desc"],
        workGroup: "PRINT",
        orderByDefault: this.crud.query.orderByDefault || true,
        current: 1,
      });
      this.downLoading = true;
      const res = await downloadPlanSch(
        Object.assign({}, this.crud.query, {
          ids:
            this.tableSelected.length > 0
              ? this.tableSelected.map((item) => item.id)
              : null,
        })
      );
      downloadFile(res, "印刷工序数据", "xls");
      setTimeout(() => {
        this.downLoading = false;
      }, 1000);
    },
    // 合并
    async handleMerge() {
      this.mergeLoading = true;
      const res = await mergePlan(this.tableSelected);
      if (res.success) {
        this.crud.refresh();
        this.saveMach();
      }
      this.mergeLoading = false;
    },
    // 动态计算表格高度
    handleTableHeight(type) {
      this.$nextTick(() => {
        const scHeader = document.getElementsByClassName(
          "print head-container"
        );
        if (this.crud.query.hasPlan === "0") {
          const height =
            document.body.clientHeight -
            84 -
            55 -
            scHeader[0].offsetHeight -
            32 -
            45 -
            70 -
            30;
          if (this.crud.data.length === 0) {
            this.tableHeight = 100;
          } else if (this.crud.data.length * 45 <= height) {
            this.tableHeight = this.crud.data.length * 45 + 42;
          } else {
            this.tableHeight = height;
          }
        } else {
          if (scHeader && scHeader.length > 0) {
            const height =
              document.body.clientHeight -
              84 -
              55 -
              scHeader[0].offsetHeight -
              48 -
              70 -
              30;
            if (this.crud.data.length === 0) {
              this.tableHeight = 100;
            } else if (this.crud.data.length * 45 <= height) {
              this.tableHeight = this.crud.data.length * 45 + 42;
            } else {
              this.tableHeight = height;
            }
          }
        }
        if (type) {
          this.$refs.table.bodyWrapper.scrollTop = 0; // 每次刷新都要将表格的滚动条回到顶部
        }
      });
    },
    /* 级联选择器打开创建一个按钮和输入框 */
    visibleChange(visible, refName) {
      if (this.moveFlag) {
        this.moveFlag = false;
        if (visible) {
          const ref = this.$refs[refName];
          let popper = ref.$refs.popper;
          if (popper.$el) popper = popper.$el;
          if (
            !Array.from(popper.children).some(
              (v) => v.className === "el-cascader-menu__list"
            )
          ) {
            const el = document.createElement("button");
            const inp = document.createElement("input");
            el.className = "el-button";
            inp.className = "el-input";
            el.style = "margin: 5px;height:30px;line-height: 0px;";
            inp.style =
              "width:100px;height:28px;outline: none;margin-left:5px;border:1px solid #dcdfe6;padding-left:5px";
            inp.type = "number";
            inp.placeholder = "自定义移动";
            el.innerHTML = `确认`;
            popper.appendChild(inp);
            popper.appendChild(el);
            /* 点击 */
            el.onclick = () => {
              planSchMove({
                plans: this.tableSelected.map((item) => item),
                customSort: inp.value * 1,
                custom: true,
                max: false,
                workGroup: "PRINT",
              }).then((res) => {
                inp.value = "";
                this.crud.toQuery();
              });

              if (ref.toggleDropDownVisible) {
                ref.toggleDropDownVisible(false);
              } else {
                ref.visible = false;
              }
            };
          }
        }
      }
    },
    // 获取上道生产状态下拉框
    async duceStateOpl() {
      const res = await getDuceState();
      if (res.success) {
        const arr = [];
        Object.keys(res.data).forEach((key) => {
          arr.push({ label: res.data[key], value: key });
        });
        this.duceState = arr;
      }
    },
    // 跳转全景
    toFullView(row) {
      const text = this.$router.resolve({
        path: "/fullview",
        query: {
          id: row.workId,
        },
      });
      // 打开一个新的页面
      window.open(text.href, "_blank");
    },
    // 查看sop
    async lookSop(row) {
      const res = await getWork(row.workId);
      if (res.success) {
        this.activeWrod = res.data.content;
        let i = null;
        res.data.content.parts.some((item, index) => {
          if (row.partId === item.id) {
            i = index;
            return true;
          }
        });
        const params = {
          currentPart: res.data.content.parts[i],
          pricingFormingDtoList: res.data.content.formings,
          prodName: res.data.content.prodName,
          workCode: res.data.content.code,
          state: res.data.content.state,
        };
        params.currentPart = Object.assign(params.currentPart, {
          pricingPrepressDtoList: params.currentPart.prepressDtos,
          pricingPrintDtoList: params.currentPart.printDtos,
          pricingAfterDtoList: params.currentPart.afterDtos,
        });
        this.$refs.sopDialog.openDialog(params);
      }
    },
    // 修改sop
    async saveSop(val) {
      this.activeWrod.parts[0].cutSop = val;
      const res = await sopModify(this.activeWrod);
      if (res.success) {
        console.log(res, "baocunchengg");
      }
    },
    // 新增外协回调
    addRefresh() {
      this.crud.refresh();
      this.saveMach();
    },
    // 拆分,合并,外协,提交.驳回,终止,机台调度,报工接口成功后调用
    async saveMach() {
      const params = {
        machId: this.currentMachine,
        group: "PRINT",
      };
      const res = await saveMachPlans(params);
      if (res.success) {
        console.log(res);
      }
    },
    async getOriginallyMachNameOption() {
      const res = await queryByProcessTypeId(3);
      if (res.success) {
        this.originallyMachNameOption = res.data.content;
        console.log(res.data.content, "111");
      }
    },
    scheduleStateChange(val) {
      this.$layer.iframe({
        content: {
          content: val == "工单排程" ? scheduleReport : processScheduleReport,
          parent: this,
          data: {
            workGroup: "PRINT",
            tableColumn: this.tableColumn,
            machId: this.crud.query.machId || null,
          },
        },
        area: defaultWindowSize(),
        title: `${val}报告`,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true,
        resize: true,
        end: () => {
          this.crud.toQuery();
        },
      });
    },
    allPlanChange(value) {
      if (!value) {
        this.crud.page.size = 10;
        this.crud.query.size = this.crud.page.size;
        this.crud.query.current = 1;
      }
      localStorage.setItem("allPlan", value);
      this.crud.toQuery();
    },
  },
};
</script>

<style lang="scss" scoped>
.option-all {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .noStart::after {
    content: " ";
    display: inline-block;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: #d2d2d2;
    margin-left: 8px;
    margin-bottom: 5%;
  }
  .half::after {
    content: " ";
    display: inline-block;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: orange;
    margin-left: 8px;
    margin-bottom: 5%;
  }
  .finished::after {
    content: " ";
    display: inline-block;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: #a1c594;
    margin-left: 8px;
    margin-bottom: 5%;
  }
}
.head-container {
  ::v-deep .crud-opts {
    align-items: flex-end !important;
  }
  ::v-deep .comp_btn {
    top: -33px !important;
  }
}
::v-deep .is-current {
  .el-tree-node__content {
    background-color: #e8f0f9 !important;
  }
}
.sortSelect {
  margin-bottom: 40px !important;
}
.route-bottom {
  display: flex;
  justify-content: space-between;
  .route-img-top {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: flex-end;
    justify-items: end;
    margin: 10px 0;
  }
  .img-position {
    width: 100%;
    height: 200px;
    border: 1px solid #dcdfe6;
    border-radius: 5px;
    img {
      cursor: pointer;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      margin: auto;
    }
  }
}
// 打开下载文字框
.open-download {
  cursor: pointer;
  font-size: 12px;
  span:hover {
    color: rgb(73, 73, 235);
  }
}
.pdf-open {
  cursor: pointer;
  margin: 6px 0px;
  font-size: 12px;
  span:hover {
    color: rgb(73, 73, 235);
  }
}
//底部工艺路线
.routing {
  background-color: #fff;
  width: 60%;
  .top {
    width: 100%;
    height: 32px;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    // justify-content: space-between;
    margin: 10px 0;
    .left {
      color: #5d5d6c;
    }
  }
  .component {
    > div {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      margin-bottom: 10px;
      p {
        white-space: nowrap;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        margin-left: 10px;
        li {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          margin-bottom: 5px;
          > i {
            padding: 0 10px;
            font-size: 22px;
          }
          .pathLiBox {
            border: 2px solid #ccc;
            border-radius: 6px;
            padding: 2px 8px;
            display: flex;
            flex-wrap: nowrap;
            align-items: center;
            .pathLeftItem {
              margin-right: 5px;
              padding: 0 5px;
              display: flex;
              flex-wrap: nowrap;
              align-items: center;
            }
            .pathRightItem {
              min-height: 37px;
              display: flex;
              flex-direction: column;
              justify-content: center;
            }
          }
        }
      }
    }
  }
}
.selectBtn {
  width: 100%;
  padding-top: 5px;
  padding-bottom: 5px;
  display: flex;
  flex-wrap: nowrap;
  justify-content: center;
  position: absolute;
  bottom: 0;
  background-color: #fff;
  button {
    padding-left: 12px;
    padding-right: 12px;
  }
}
.app-container {
  display: flex;
  padding-top: 0;
  padding-left: 0;
  overflow-x: scroll;
  .process-machine {
    width: 200px;
    height: 100%;
    flex-shrink: 0;
    .slot_tree_node {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      padding-right: 8px;
      span {
        font-size: 14px;
      }
      .disable_txt {
        font-size: 8px;
      }
    }
  }
  .print-main {
    flex: 1;
    width: 0;
    ::v-deep .head-container.print {
      .crud-opts {
        .span:first-child {
          display: none;
        }
        .file_upload {
          display: none;
        }
        .crud-opts-left {
          .el-button,
          .el-cascader,
          .el-select {
            margin-bottom: 5px;
          }
        }
      }
    }
    .el-table {
      ::v-deep .el-table__body-wrapper {
        z-index: 2;
        &::-webkit-scrollbar {
          height: 8px;
        }
      }
      ::v-deep .el-table__fixed-body-wrapper {
        height: calc(100% - 49px) !important;
      }
      .operation-header {
        ::v-deep .comp {
          display: inline;
          .comp_btn {
            right: -19px;
            top: 0;
            padding: 0;
            font-size: 12px;
          }
        }
      }
      .my-btns {
        display: flex;
        justify-content: space-evenly;
      }
    }
  }
}
</style>
