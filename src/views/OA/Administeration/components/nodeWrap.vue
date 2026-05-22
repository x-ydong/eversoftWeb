<template>
  <div class="nodeflow-components">
    <div class="node-wrap" v-if="nodeConfig.type != 4">
      <div
        class="node-wrap-box"
        v-if="nodeConfig.type && nodeConfig.type != 0"
        :class="
          (nodeConfig.type == 0 ? 'start-node ' : '') +
          (isTried && nodeConfig.error ? 'active error' : '')
        "
      >
        <div @click="setPerson">
          <div
            class="title"
            :style="
              'background: rgb(' +
              ['87, 106, 149', '230, 162, 60', '72, 128, 255'][
                nodeConfig.type
              ] +
              ');'
            "
          >
            <span class="editable-title">{{ nodeConfig.nodeName }}</span>
            <i
              class="el-icon-close close"
              v-if="nodeConfig.type != 0"
              @click.stop="delNode()"
            ></i>
          </div>
          <div class="content">
            <div class="text" v-if="nodeConfig.type == 1">
              <span
                class="placeholder"
                v-if="setApproverStr(nodeConfig) === ''"
              >
                请选择{{ placeholderList[nodeConfig.type] }}
              </span>
              {{ setApproverStr(nodeConfig) }}
            </div>
            <div class="text" v-if="nodeConfig.type == 2">
              <span
                class="placeholder"
                v-if="setApproverStr(nodeConfig) === ''"
              >
                请选择{{ placeholderList[nodeConfig.type] }}
              </span>
              {{ setApproverStr(nodeConfig) }}
            </div>
            <i class="el-icon-arrow-right arrow"></i>
          </div>
          <div class="error_tip" v-if="isTried && nodeConfig.error">
            <i class="el-icon-warning" style="color: rgb(242, 86, 67)"></i>
          </div>
        </div>
      </div>
      <addNode :childNodeP.sync="nodeConfig.childNode"></addNode>
    </div>
    <div class="branch-wrap" v-if="nodeConfig.type == 4">
      <div class="branch-box-wrap">
        <div class="branch-box">
          <button class="add-branch" @click="addTerm">添加条件</button>
          <div
            class="col-box"
            v-for="(item, index) in nodeConfig.conditionNodes"
            :key="index"
          >
            <div class="condition-node">
              <div class="condition-node-box">
                <div
                  class="auto-judge"
                  @click="setPerson(item.priorityLevel, item)"
                  :class="isTried && item.error ? 'error active' : ''"
                >
                  <div
                    class="sort-left"
                    v-if="index != 0"
                    @click.stop="arrTransfer(index, -1)"
                  >
                    &lt;
                  </div>
                  <div class="title-wrapper">
                    <span class="editable-title">{{ item.nodeName }}</span>
                    <span class="priority-title"
                      >优先级{{ item.priorityLevel }}</span
                    >
                    <i
                      class="el-icon-close close"
                      @click.stop="delTerm(index)"
                    ></i>
                  </div>
                  <div
                    class="sort-right"
                    v-if="index != nodeConfig.conditionNodes.length - 1"
                    @click.stop="arrTransfer(index)"
                  >
                    &gt;
                  </div>
                  <div class="content">
                    {{ conditionStr(item, index) }}
                  </div>
                  <div class="error_tip" v-if="isTried && item.error">
                    <i
                      class="el-icon-warning"
                      style="color: rgb(242, 86, 67)"
                    ></i>
                  </div>
                </div>
                <addNode
                  :childNodeP.sync="item.childNode"
                  :tip="'条件'"
                ></addNode>
              </div>
            </div>
            <nodeWrap
              v-if="item.childNode && item.childNode"
              :dataFields="dataFields"
              :nodeConfig.sync="item.childNode"
              :isTried.sync="isTried"
            ></nodeWrap>
            <div class="top-left-cover-line" v-if="index == 0"></div>
            <div class="bottom-left-cover-line" v-if="index == 0"></div>
            <div
              class="top-right-cover-line"
              v-if="index == nodeConfig.conditionNodes.length - 1"
            ></div>
            <div
              class="bottom-right-cover-line"
              v-if="index == nodeConfig.conditionNodes.length - 1"
            ></div>
          </div>
        </div>
        <addNode :childNodeP.sync="nodeConfig.childNode"></addNode>
      </div>
    </div>
    <nodeWrap
      v-if="nodeConfig.childNode && nodeConfig.childNode"
      :dataFields="dataFields"
      :nodeConfig.sync="nodeConfig.childNode"
      :isTried.sync="isTried"
    ></nodeWrap>
    <el-drawer
      :visible.sync="approverDrawer"
      custom-class="set_promoter"
      append-to-body
      direction="rtl"
      size="560px"
      :before-close="saveApprover"
    >
      <div slot="title" class="title flex">
        <span v-if="!approverConfig.titleInputFlag">{{
          approverConfig.nodeName
        }}</span>
        <el-input
          maxlength="20"
          autofocus
          v-else
          v-model="approverConfig.nodeName"
          @blur="nodeNameBlur"
          placeholder=""
        ></el-input>
        <!-- 默认条件不需编辑 -->
        <i
          v-if="!defaultApprovalDrawer"
          class="iconfont icon-icon_edit1 mainColor"
          @click="editNodename"
        ></i>
      </div>
      <div>
        <div class="drawer-content" v-if="approverConfig.type == 1">
          <el-tabs :is-hide-nav="true">
            <el-tab-pane label="审批人类型">
              <!-- 发起人 -->
              <div v-if="approverConfig.examineMode === '3'">
                <!-- 插入人员 -->
              </div>
              <!-- 审核人 -->
              <div v-else>
                <el-radio-group
                  v-model="approverConfig.settype"
                  @change="setTypeRadio"
                >
                  <el-radio label="2">部门主管</el-radio>
                  <el-radio label="1" @change="setExamineModeRadio"
                    >指定成员</el-radio
                  >
                </el-radio-group>
                <el-form ref="form" label-width="90px">
                  <el-form-item :label="setTypeLabel">
                    <!-- v-model="approverConfig.nodeUserList" -->
                    <div v-if="approverConfig.settype === '1'">
                      <el-button @click.native="openthis = true"
                        >添加/修改成员</el-button
                      >
                      <el-tag
                        v-for="tag in approverConfig.nodeUserList"
                        :key="tag.name"
                        closable
                        type="success"
                        @close="handleClose(tag)"
                      >
                        {{ tag.name }}
                      </el-tag>
                      <el-dialog :visible.sync="openthis">
                        <ChoosePeople
                          @peopleSelected="peopleSelected"
                          :multiple="true"
                          style="height: 500px"
                        />
                      </el-dialog>
                    </div>
                  </el-form-item>
                </el-form>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        <div
          class="drawer-content drawer-content-condition"
          v-if="approverConfig.type == 3"
        >
          <!-- 默认条件 -->
          <div>
            <div class="condition-conent-group">
              <div
                class="condition-group-select"
                v-for="(it, ind) in approverConfig.conditionList"
                :key="ind"
              >
                <div class="mg-bot-10">
                  <div v-if="ind === 0" class="flex flex-style">
                    <!-- <span class="dang-style">当</span> -->
                    <!-- <i
                      class="remove el-icon-delete"
                      @click="removeCondition('oneCondition', 1, ind)"
                    ></i> -->
                  </div>
                  <div v-else class="flex">
                    <!-- <el-select
                      style="width: 110px"
                      v-model="it.optType"
                      placeholder="请选择"
                    >
                      <el-option label="且" :value="'&&'"></el-option>
                      <el-option label="或" :value="'||'"></el-option>
                    </el-select> -->
                    <!-- <i
                      class="remove iconfont el-icon-delete"
                      @click="removeCondition('oneCondition', 1, ind)"
                    ></i> -->
                  </div>
                </div>
                <el-row :gutter="5" class="mg-bot-10">
                  <el-col :span="8">
                    <el-select
                      v-model="it.type"
                      placeholder="请选择"
                      @change="dataFieldsChange(it)"
                    >
                      <el-option
                        v-for="item in dataFields"
                        :label="item.name"
                        :value="item.key"
                        :key="item.key"
                      ></el-option>
                    </el-select>
                  </el-col>
                  <div v-if="it.leftFiledsName=='发起人'">
                    <el-col>
                      <div>
                      <el-button @click.native="openpeople(ind)"
                        >添加/修改成员</el-button
                      >
                      <el-tag
                        v-for="tag in it.zdy1"
                        :key="tag.name"
                        closable
                        type="success"
                        @close="handleClosetwo(tag,it.zdy1)"
                      >
                        {{ tag.name }}
                      </el-tag>
                      <el-dialog :visible.sync="openthistwo">
                        <ChoosePeople
                          @peopleSelected="people"
                          :multiple="true"
                          style="height: 500px"
                        />
                      </el-dialog>
                    </div>
                    </el-col>
                  </div>
                  <div v-else>
                  <el-col :span="5">
                    <el-select v-model="it.optType" placeholder="请选择">
                      <!-- @change="symbol(it)"> -->
                      <el-option
                        v-for="item in operatorList"
                        :label="item"
                        :value="item"
                        :key="item"
                      ></el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="10">
                    <el-date-picker
                      v-model="it.zdy1"
                      v-if="it.leftFiledsType === 'date'"
                      type="date"
                      placeholder="选择日期"
                      value-format="yyyy-MM-dd"
                      @focus="it.zdy1=null"
                    >
                    </el-date-picker>
                    <div v-else style="width:250px;displas:flex">
                    <el-input
                      style="width:110px"
                      v-model="it.zdy1"
                      placeholder="请输入"
                      type="number"
                    ></el-input>
                    <el-input
                      style="width:110px"
                      v-if="it.optType==='介于两个数之间'"
                      v-model="it.zdy2"
                      placeholder="请输入"
                      type="number"
                    ></el-input>
                    <i
                      class="remove iconfont el-icon-delete"
                      style="margin-left:20px"
                      @click="removeCondition('oneCondition', 1, ind)"
                    ></i>
                    </div>
                  </el-col>
                  </div>
                </el-row>
              </div>
              <div
                class="conditionbtn"
                @click="addConditionGroup('1', approverConfig)"
              >
                <el-button type="">
                  <i class="el-button-suffix el-icon-plus"></i>添加条件
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="set_promoter_footer flex">
        <div class="flex">
          <el-button type="primary" @click="saveApprover">确定</el-button>
          <el-button @click="approverDrawer = false">取消</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>
<script>
import addNode from "./addNode";
import ChoosePeople from "@/components/ChoosePeople/all";
export default {
  name: "nodeWrap",
  components: { addNode, ChoosePeople },
  props: ["nodeConfig", "isTried", "dataFields"],
  data() {
    return {
      inde:0,
      openthis: false,
      openthistwo: false,
      placeholderList: ["发起人", "审核人", "抄送人"],
      directorLevelList: [
        {
          value: "1",
          label: "第一级主管",
        },
      ],
      //审批弹框字段Obj
      approverConfig: {
        nodeUserList: [],
      },
      searchUser: "",
      directorLevel: "1", //主管层级
      nodeUser: "", //审批人（stringList）
      approverDrawer: false, //审批弹框
      defaultApprovalDrawer: false, //默认条件弹框
      conditionDrawer: false, //条件弹框
      //条件弹框字段
      conditionsConfig: {},
      conditionConfig: {}, //条件弹框item
      userInfo: {
        data: [],
        total: 0,
      },
      examineModeList: [
        {
          value: "1",
          label: "会签审批",
          mark: "需要所有审批人同意，该审批节点才通过",
        },
        {
          value: "2",
          label: "或签审批",
          mark: "任意一名审批人同意，该审批节点即通过",
        },
        {
          value: "3",
          label: "逐级审批",
          mark: "按人事部门层级逐级依次审批后，该审批节点才通过",
        },
      ],
      operatorList: [
        "小于",
        "大于",
        "小于等于",
        "等于",
        "大于等于",
        "介于两个数之间",
      ],
      // -----
      isInputList: [],
      isInput: false,
      hasFlag: false,
      conditionTip: "",
      bPriorityLevel: "",
      conditionList: [],
      pager: {
        current: 1,
        size: 10,
      },
      selectionList: [], //表格选中id
      userOriginList: [],
    };
  },
  watch: {
    approverDrawer(val) {
      if (!val) {
        this.defaultApprovalDrawer = false;
      }
    },
    approverDrawer(val) {
      if (!val) {
        this.hasFlag = false;
        this.conditionTip = "";
      }
    },
  },

  computed: {
    setTypeLabel() {
      if (this.approverConfig.settype === "2") return "部门主管";
      if (
        this.approverConfig.settype === "role" &&
        this.approverConfig.type === 1
      )
        return "审批角色：";
      if (
        this.approverConfig.settype === "role" &&
        this.approverConfig.type === 2
      )
        return "抄送角色：";
      if (this.approverConfig.settype === "1") return "指定成员：";
      return "";
    },
  },
  async mounted() {
    if (this.nodeConfig.type == 1) {
      this.nodeConfig.error = this.setApproverStr(this.nodeConfig) == "";
    } else if (this.nodeConfig.type == 2) {
      this.nodeConfig.error = this.setApproverStr(this.nodeConfig) === "";
    } else if (this.nodeConfig.type == 4) {
      for (var i = 0; i < this.nodeConfig.conditionNodes.length; i++) {
        this.nodeConfig.conditionNodes[i].error =
          this.conditionStr(this.nodeConfig.conditionNodes[i], i) ==
          "请设置条件";
      }
    }
  },
  methods: {
    remoteMethod(query) {
      this.searchUser = query;
      if (query !== "") {
        if (this.approverConfig.settype === "1") {
          // this.companyUsersList();
        }
      }
    },
    selectionChange(val) {
      this.selectionList = val.map((item) => item.id);
    },
    saveUserInfo() {
      this.approverConfig.nodeUserList = this.selectionList;
      // this.dialogFlag = false;
    },
    //删除条件
    removeCondition(conditonflag, index, ind) {
      this.approverConfig.conditionList.splice(ind, 1);
    },
    //审批选择节点
    setExamineModeRadio(val) {
      this.$set(this.approverConfig, "value", "");
      this.$set(this.approverConfig, "nodeUserList", []);
      if (val === "3") {
        this.approverConfig.settype = "2";
      }
    },
    //添加条件
    addConditionGroup(flag, item) {
      if (flag === "1") {
        item.conditionList.push({
          type: "",
          optType: "",
          zdy2: "",
          zdy1: null,
        });
        return;
      }
    },
    //节点类型
    setTypeRadio(val) {
      if (this.approverConfig.nodeUserList.length > 0) {
        this.approverConfig.nodeUserList = "";
      }
      // this.approverConfig.value = ''
      if (val === "role") {
        // this.companyRoles()
        return;
      }
      if (val === "1") {
        // this.companyUsersList()
        return;
      }
    },
    //修改节点name
    editNodename() {
      this.$set(this.approverConfig, "titleInputFlag", true);
    },
    nodeNameBlur() {
      this.$set(this.approverConfig, "titleInputFlag", false);
    },
    //条件显示
    conditionStr(item, index) {
      // console.log(item,123);
      let {
        conditionList, //条件组
        conditionString, //条件数据
        conditionStringName, //条件显示
      } = item;
      let arr = [true]; //判断条件是否有值
      if (conditionList.length === 0 || conditionString === "") {
        return "请设置条件";
      }
      if (conditionList.length !== 0) {
        conditionList.forEach((item, index) => {
          item.type =item.type||''
          item.optType =item.optType||''
          item.zdy1=item.zdy1||null
          conditionStringName =
            item.type +
            item.optType +
            item.zdy1;
          if (
            item.type == "" ||
            item.optType == "" ||
            item.zdy2 == "" ||
            item.zdy1 == null
          ) {
            arr.push(false);
          }
          if (index !== 0) {
            arr.push(false);
          }
        });
        // if (arr.includes(false)) {
        //   return "请设置条件";
        // }
      }
      return conditionStringName;
    },
    dealStr(str, obj) {
      let arr = [];
      let list = str.split(",");
      for (var elem in obj) {
        list.map((item) => {
          if (item == elem) {
            arr.push(obj[elem].value);
          }
        });
      }
      return arr.join("或");
    },
    //审批人抄送人显示和校验
    setApproverStr(nodeConfig) {
      nodeConfig.settype=nodeConfig.settype.toString()
      let a=""
      nodeConfig.nodeUserList.forEach(it => {
       a=a+","+it.name
      });
      nodeConfig.valueName=a
      if (nodeConfig.value == "") return "";
      if (nodeConfig.type === 1) {
        if (
          nodeConfig.settype === "2" &&
          nodeConfig.examineMode !== "3"
        ) {
          return `由部门主管会签`;
        }
        return `由${nodeConfig.valueName}会签`;
      }
    },
    //保存弹框设置
    saveApprover() {
      if (this.approverConfig.type === 3) {
        this.saveCondition();
        return;
      }
      let nameList = [];
      if (this.approverConfig.nodeUserList.length > 0) {
        this.approverConfig.nodeUserList.forEach((item) => {
          nameList.push(item.name);
        });
        this.approverConfig.value = nameList.join(",");
        this.approverConfig.valueName = nameList.join(",");
      } else if (this.approverConfig.settype !== "2") {
        this.approverConfig.value = "";
        this.approverConfig.valueName = "";
      }
      if (this.approverConfig.settype === "2") {
        //抄送 、审批人逐级审批
        if (this.approverConfig.type === 2 || this.approverConfig.type === 1) {
          let num = this.approverConfig.value;
          if (num.indexOf("m") !== -1) {
            num = num.substring(2);
          }
          this.directorLevelList.forEach((item, index) => {
            if (index === num - 1) this.approverConfig.valueName = item.name;
          });
          // 默认值
          if (
            this.approverConfig.type === 1 &&
            this.approverConfig.settype == "2" &&
            !this.approverConfig.value
          ) {
            this.approverConfig.value = "主管";
          }
        } else {
          this.approverConfig.value = "主管";
        }
      }
      this.approverConfig.error =
        this.setApproverStr(this.approverConfig) === "";
      // 通过hasFlag区分添加节点后自动出现弹框及点击出现弹框
      if (this.hasFlag) {
        if (
          this.nodeConfig.conditionNodes &&
          this.nodeConfig.conditionNodes.length > 0 &&
          this.conditionTip
        ) {
          //条件分支
          this.nodeConfig.conditionNodes.forEach((element) => {
            if (
              element.childNode &&
              !element.childNode.value &&
              element.childNode.nodeName === this.approverConfig.nodeName
            ) {
              //条件分支节点赋值
              element.childNode = this.approverConfig;
            }
          });
        } else {
          this.nodeConfig.childNode = this.approverConfig;
        }
        this.$emit("update:nodeConfig", this.nodeConfig);
      } else {
        this.$emit("update:nodeConfig", this.approverConfig);
      }
      this.approverDrawer = false;
    },
    //保存条件设置
    saveCondition() {
      this.approverDrawer = false;
      let conditionString = ""; // 后端要的数据
      let conditionStringName = ""; //前端显示
      //条件循环设置
      if (this.approverConfig.conditionList) {
        this.approverConfig.conditionList.forEach((it, ind) => {
            it.type =it.type||''
            it.optType =it.optType||''
            it.zdy1=it.zdy1||null
            it.leftFiledsName=it.leftFiledsName||''
          conditionString =
            conditionString +
            it.type +
            it.optType +
            it.zdy1;
          conditionStringName =
            // it.leftFiledsName +
            it.type +
            it.optType +
            it.zdy1;
        });
        // conditionString =
        //   conditionString + this.approverConfig.conditionGroupOperator;
        // conditionStringName =
        //   conditionStringName + this.approverConfig.conditionGroupOperator;
      }
      // this.approverConfig.conditionString = conditionString;
      // this.approverConfig.conditionStringName = conditionStringName;
      for (var i = 0; i < this.conditionsConfig.conditionNodes.length; i++) {
        this.conditionsConfig.conditionNodes[i].error =
          this.conditionStr(this.conditionsConfig.conditionNodes[i], i) ==
          "请设置条件";
      }
      // 区分添加节点后自动出现弹框及点击出现弹框
      if (this.hasFlag) {
        this.nodeConfig.childNode = this.conditionsConfig;
        this.$emit("update:nodeConfig", this.nodeConfig);
      } else {
        this.$emit("update:nodeConfig", this.conditionsConfig);
      }
    },
    //条件字段显示name
    dataFieldsChange(it) {
      console.log(it);
      this.dataFields.forEach((item) => {
        if (item.key === it.type) {
          this.$set(it, "leftFiledsName", item.name);
          this.$set(it, "leftFiledsType", item.type);
        }
      });
      if (it.leftFiledsName == "发起人") {
        this.getPeopleTree();
        if (!(it.zdy1 instanceof Array)) {
          it.optType=""
          it.zdy2=""
          it.zdy1=[]
        }
      }else{
        it.optType=""
        it.zdy2=""
        it.zdy1=null
      }
    },
    //删除节点
    delNode() {
      this.$emit("update:nodeConfig", this.nodeConfig.childNode);
    },
    //添加条件
    addTerm() {
      // console.log(this.$route.query.flowType,77);
      let len = this.nodeConfig.conditionNodes.length;
      this.nodeConfig.conditionNodes.push({
        flowType: this.$route.query.flowType,
        nodeName: "条件" + len,
        flowType: this.$route.query.flowType,
        type: 3,
        priorityLevel: len + 1,
        conditionGroupOperator: "",
        conditionList: [
          {
            type: "",
            optType: "",
            zdy2: "",
            zdy1: null,
          },
        ],
      });
      for (var i = 0; i < this.nodeConfig.conditionNodes.length; i++) {
        this.nodeConfig.conditionNodes[i].error =
          this.conditionStr(this.nodeConfig.conditionNodes[i], i) ==
            "请设置条件" && i != this.nodeConfig.conditionNodes.length - 1;
      }
      this.$emit("update:nodeConfig", this.nodeConfig);
    },
    //删除条件
    delTerm(index) {
      this.nodeConfig.conditionNodes.splice(index, 1);
      for (var i = 0; i < this.nodeConfig.conditionNodes.length; i++) {
        this.nodeConfig.conditionNodes[i].error =
          this.conditionStr(this.nodeConfig.conditionNodes[i], i) ==
            "请设置条件" && i != this.nodeConfig.conditionNodes.length - 1;
      }
      this.$emit("update:nodeConfig", this.nodeConfig);
      if (this.nodeConfig.conditionNodes.length == 1) {
        if (this.nodeConfig.childNode) {
          if (this.nodeConfig.conditionNodes[0].childNode) {
            this.reData(
              this.nodeConfig.conditionNodes[0].childNode,
              this.nodeConfig.childNode
            );
          } else {
            this.nodeConfig.conditionNodes[0].childNode =
              this.nodeConfig.childNode;
          }
        }
        this.$emit(
          "update:nodeConfig",
          this.nodeConfig.conditionNodes[0].childNode
        );
      }
    },
    reData(data, addData) {
      if (!data.childNode) {
        data.childNode = addData;
      } else {
        this.reData(data.childNode, addData);
      }
    },
    //打开弹框
    setPerson(priorityLevel, item, data, tip) {
      this.approverDrawer = true;
      // 默认条件
      if (item && item.nodeName === "默认") {
        this.defaultApprovalDrawer = true;
      } else {
        this.defaultApprovalDrawer = false;
      }
      if (tip) {
        this.conditionTip = tip;
      }
      if (data) {
        //添加节点自动出现弹框传值
        this.hasFlag = true;
        // 条件
        if (priorityLevel == 1) {
          this.bPriorityLevel = priorityLevel;
          this.conditionsConfig = JSON.parse(JSON.stringify(data));
          this.approverConfig =
            this.conditionsConfig.conditionNodes[priorityLevel - 1];
          return;
        }
        // 审批人、抄送人
        this.approverConfig = JSON.parse(JSON.stringify(data));
      } else {
        //点击出现弹框
        // 条件
        let { type } = this.nodeConfig;
        if (type == 4) {
          this.bPriorityLevel = priorityLevel;
          this.conditionsConfig = JSON.parse(JSON.stringify(this.nodeConfig));
          this.approverConfig =
            this.conditionsConfig.conditionNodes[priorityLevel - 1];
          return;
        }
        // 审批人、抄送人
        this.approverConfig = JSON.parse(JSON.stringify(this.nodeConfig));
      }

      if (this.approverConfig && this.approverConfig.settype === "role") {
        // this.companyRoles()
        return;
      }
      if (this.approverConfig && this.approverConfig.settype === "1") {
        // this.companyUsersList()
        return;
      }
    },
    peopleSelected(data) {
      data.forEach((it) => {
        if (it.children == null) {
          delete it.children;
        }
      });
      data.forEach((it) => {
        it.valueName = it.name;
        it.operatorId=it.id
      });
      this.approverConfig.nodeUserList = data;
      this.openthis = false;
      // console.log(val);
    },
    handleClose(tag) {
      this.approverConfig.nodeUserList.splice(
        this.approverConfig.nodeUserList.indexOf(tag),
        1
      );
    },
    people(data){
      this.approverConfig.conditionList[this.inde].zdy1=data
      this.openthistwo = false;
    },
    handleClosetwo(tag,list) {
      list.splice(
        list.indexOf(tag),
        1
      );
    },
    openpeople(index){
      this.openthistwo = true
      this.inde=index
    },
    //获取角色
    // companyRoles() {
    //   companyRoles(this.$store.state.userInfo.companyId).then((res) => {
    //     res.data.forEach((item) => {
    //       if (item.application.appNum === this.$route.query.appNum) {
    //         this.useroptions = item.roleInfos
    //       }
    //     })
    //   })
    // },
    //获取用户(有效)
    // async companyUsersList() {
    //   let params = {
    //     companyId: this.$store.state.userInfo.companyId,
    //     // current: this.pager.current,
    //     size: 20000,
    //     status: "enable",
    //     nameLike: this.searchUser
    //     // ...this.filters    //搜索条件
    //   }
    //   let res = await companyUsersList(params);
    //   if (res.code === '200') {
    //     res.data.records.forEach((item) => {
    //       item.name = item.nickName ? item.nickName : item.userName
    //     })
    //     this.useroptions = res.data.records;
    //     this.userInfo.data = res.data.records;
    //     this.userInfo.total = res.data.total;
    //     return res.data.records;
    //   }

    // },
    arrTransfer(index, type = 1) {
      //向左-1,向右1
      this.nodeConfig.conditionNodes[index] =
        this.nodeConfig.conditionNodes.splice(
          index + type,
          1,
          this.nodeConfig.conditionNodes[index]
        )[0];
      this.nodeConfig.conditionNodes.map((item, index) => {
        item.priorityLevel = index + 1;
      });
      for (var i = 0; i < this.nodeConfig.conditionNodes.length; i++) {
        this.nodeConfig.conditionNodes[i].error =
          this.conditionStr(this.nodeConfig.conditionNodes[i], i) ==
            "请设置条件" && i != this.nodeConfig.conditionNodes.length - 1;
      }
      this.$emit("update:nodeConfig", this.nodeConfig);
    },
  },
};
</script>
<style lang="less">
.el-dialog__title {
  font-size: 18px !important;
  font-weight: 600 !important;
}
.default-style {
  margin-left: 25px;
}
.search-style {
  label {
    width: 50px !important;
  }
  .el-row {
    padding-right: 0px !important;
  }
  .el-form-item__content {
    margin-left: 50px !important;
  }
}
.flex-style {
  display: flex;
  justify-content: space-between;
}
.dang-style {
  font-size: 14px;
}
.dialog-style {
  z-index: 99999 !important;
  background: rgba(0, 0, 0, 0.5);
}
.v-modal {
  background: none !important;
  z-index: -1 !important;
}
//弹框
.set_promoter {
  .el-drawer__header {
    margin-bottom: 0;
    padding: 0 24px;
    border-bottom: 1px solid #ebebeb;

    .title {
      height: 64px;
      line-height: 64px;
      font-size: 20px;
      color: #333;
      justify-content: flex-start;

      i {
        margin-left: 8px;
        font-size: 30px;
      }
    }
  }

  .el-drawer__body {
    overflow-y: auto;
    max-height: calc(100% - 64px);
    padding-bottom: 80px;
  }

  .drawer-content {
    padding: 24px;

    .el-radio {
      margin-bottom: 16px;

      .mark {
        color: #828282;
      }

      &.is-checked {
        .mark {
          color: #4880ff;
        }
      }

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  .drawer-content-condition {
    padding: 24px 0;

    .condition-conent-group {
      border-bottom: solid 1px #ebebeb;
      padding-bottom: 20px;

      .condition-group-title {
        padding: 0 24px;
        background: #f7f8fa;
        height: 48px;
        border-top: solid 1px #ebebeb;
        border-bottom: solid 1px #ebebeb;
        margin-bottom: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .condition-group-select {
        padding: 0 24px;
      }

      .remove {
        color: #828282;

        &:hover {
          cursor: pointer;
          color: #4880ff;
        }
      }

      .mg-bot-10 {
        margin-bottom: 10px;
      }

      .conditionbtn {
        .el-button {
          border: 1px dashed #4880ff;
          width: 110px;
        }
      }
    }

    .conditionbtn {
      padding: 0 24px;
      margin-top: 26px;

      .el-button {
        border: solid 1px #4880ff;
        color: #4880ff;
        width: 123px;
      }
    }
  }

  .set_promoter_footer {
    height: 80px;
    position: absolute;
    bottom: 0;
    left: 0;
    padding: 24px;
    justify-content: flex-end;
    background: #fff;
    width: 100%;
    border-top: 1px solid #ebebeb;
    z-index: 2;
  }

  .icon-icon_explain {
    color: #bfbfbf;
  }
}
.error_tip {
  position: absolute;
  top: 36px;
  right: 0px;
  transform: translate(150%, 0px);

  i {
    font-size: 24px;
  }
}

.add-node-popover-body {
  display: flex;
}

.el-drawer:focus,
.el-drawer__close-btn:focus {
  outline: none;
}
</style>